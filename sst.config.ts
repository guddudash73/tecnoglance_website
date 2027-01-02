/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: 'tecnoglance-website',
      removal: input?.stage === 'prod' ? 'retain' : 'remove',
      protect: ['prod'].includes(input?.stage),
      home: 'aws',
      providers: {
        aws: {
          region: 'ap-south-1',
        },
      },
    };
  },
  async run() {
    const customDomain = (process.env.APP_DOMAIN_PROD || '').trim();
    const certArn = (process.env.APP_CERT_ARN || '').trim();

    const { createHash } = await import('node:crypto');
    const { viewerRequestInjection, notFoundStatusInjection, NOT_FOUND_CACHE_CONTROL } =
      await import('./aws/edge/injections.mjs');

    // Shared by CloudFront and the Lambda. Derived, so it needs no extra secret and is stable.
    const originSecret = createHash('sha256')
      .update(`origin-verify:${process.env.INQUIRY_API_KEY || ''}:${$app.stage}`)
      .digest('hex')
      .slice(0, 32);

    const api = new sst.aws.Function('WebsiteApi', {
      handler: 'aws/lambda/index.handler',
      runtime: 'nodejs22.x',
      architecture: 'arm64',
      // Must exceed the HRMS call plus the Trace notification (20s + 15s).
      timeout: '45 seconds',
      url: true,
      environment: {
        TRACE_INQUIRY_API_URL: process.env.TRACE_INQUIRY_API_URL || '',
        TRACE_CAREER_NOTIFY_URL: process.env.TRACE_CAREER_NOTIFY_URL || '',
        INQUIRY_API_KEY: process.env.INQUIRY_API_KEY || '',
        HRMS_JOBS_API_URL: process.env.HRMS_JOBS_API_URL || '',
        HRMS_APPLY_API_URL: process.env.HRMS_APPLY_API_URL || '',
        HRMS_API_KEY: process.env.HRMS_API_KEY || '',
        ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN || '',
        ORIGIN_VERIFY_SECRET: originSecret,
      },
    });

    // AWS requires this in addition to lambda:InvokeFunctionUrl for new Function URLs.
    // SST 3.19 adds the same rule; the installed 3.17 does not.
    new aws.lambda.Permission('WebsiteApiInvoke', {
      action: 'lambda:InvokeFunction',
      function: api.name,
      principal: '*',
    });

    const router = new sst.aws.Router('WebsiteRouter', {
      ...(customDomain
        ? {
            domain: certArn
              ? { name: customDomain, cert: certArn, dns: false }
              : customDomain,
          }
        : {}),
      edge: {
        viewerRequest: {
          injection: viewerRequestInjection(originSecret),
        },
        viewerResponse: {
          injection: `
            const headers = event.response.headers;
            headers["strict-transport-security"] = { value: "max-age=31536000; includeSubDomains; preload" };
            headers["x-content-type-options"] = { value: "nosniff" };
            headers["x-frame-options"] = { value: "DENY" };
            headers["referrer-policy"] = { value: "strict-origin-when-cross-origin" };
            headers["permissions-policy"] = { value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)" };
            headers["content-security-policy"] = { value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; font-src 'self' data:; connect-src 'self' https://api.open-meteo.com https://api.bigdatacloud.net; frame-src 'self' https://www.google.com https://maps.google.com https://www.google.co.in; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:" };
            ${notFoundStatusInjection()}
          `,
        },
      },
    });

    // CloudFront gives up after 20s by default, shorter than a job application can take.
    router.route('/api', api.url, { readTimeout: '60 seconds' });

    new sst.aws.StaticSite('Website', {
      build: {
        command: 'npm run build',
        output: 'out',
      },
      errorPage: '404.html',
      assets: {
        // SST uploads only files matched here. Later entries win over earlier ones.
        fileOptions: [
          {
            files: ['**'],
            cacheControl: 'public,max-age=604800',
          },
          {
            files: ['_next/static/**', 'assets/cms/**'],
            cacheControl: 'public,max-age=31536000,immutable',
          },
          {
            files: ['assets/**'],
            ignore: ['assets/cms/**'],
            cacheControl: 'public,max-age=604800,stale-while-revalidate=86400',
          },
          {
            files: ['**/*.html', '**/*.txt', '**/*.xml', 'site.webmanifest'],
            cacheControl: 'public,max-age=0,must-revalidate',
          },
          {
            // Redirect pages for the old website's .php addresses.
            files: ['*.php'],
            contentType: 'text/html; charset=utf-8',
            cacheControl: 'public,max-age=0,must-revalidate',
          },
          {
            files: ['404.html'],
            cacheControl: NOT_FOUND_CACHE_CONTROL,
          },
        ],
      },
      router: {
        instance: router,
        path: '/',
      },
    });

    return {
      url: router.url,
      apiUrl: api.url,
    };
  },
});
