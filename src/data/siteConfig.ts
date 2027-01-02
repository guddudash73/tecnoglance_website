export interface SocialLinkItem {
  label: string;
  href: string;
  id: 'linkedin' | 'facebook' | 'instagram' | 'twitter';
}

export type SeasonalTheme = 'default' | 'christmas' | 'new_year';

export interface SiteConfigData {
  name: string;
  legalName: string;
  shortDescription: string;
  url: string;
  cin: string;
  foundedYear: number;
  phone: string;
  phoneHref: string;
  landline?: string;
  landlineHref?: string;
  email: string;
  emailHref: string;
  businessHours?: string;
  mapsUrl?: string;
  mapsEmbedUrl?: string;
  officeMapImage?: string;
  logoLight?: string;
  logoDark?: string;
  seasonalTheme?: SeasonalTheme;
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
    full: string;
  };
  socialLinks: SocialLinkItem[];
  ogDefaultImage: string;
}

export const SITE_CONFIG: SiteConfigData = {
  name: 'Tecnoglance',
  legalName: 'Tecnoglance Consulting Pvt. Ltd.',
  shortDescription:
    'ISO-certified and NSIC-registered provider of Geospatial, Drone & LiDAR Survey, BIM, Telecom Engineering, Data Annotation, and Software services.',
  url: 'https://www.tecnoglance.com',
  cin: 'U72900OR2016PTC025872',
  foundedYear: 2016,
  phone: '+91 97772 13043',
  phoneHref: 'tel:+919777213043',
  landline: '+91 674 236 1305',
  landlineHref: 'tel:+916742361305',
  email: 'info@tecnoglance.com',
  emailHref: 'mailto:info@tecnoglance.com',
  businessHours: 'Monday – Saturday, 9:30 AM – 6:30 PM IST',
  mapsUrl: 'https://maps.app.goo.gl/ZoYuybGFtx8pnoCi9',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3741.0718!2d85.8016483!3d20.3386523!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a19096206cb43b1%3A0xbc005f5270cad7ad!2sTecnoglance%20Consulting%20Pvt.%20Ltd.!5e0!3m2!1sen!2sin!4v1735800000000!5m2!1sen!2sin',
  officeMapImage: '/assets/Contact/OpenStreetMap view of Infocity and Patia.webp',
  logoLight: '/assets/logo-light.png',
  logoDark: '/assets/logo-dark.png',
  address: {
    street: 'E-51, 2nd Floor, Infocity, Patia',
    city: 'Bhubaneswar',
    region: 'Odisha',
    postalCode: '751024',
    country: 'IN',
    full: 'E-51, 2nd Floor, Infocity, Patia, Bhubaneswar, Odisha 751024',
  },
  socialLinks: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://in.linkedin.com/company/tcpl-group',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/people/Tecnoglance-consulting-Pvt-Ltd-TCPL-Groups/100075682855214/',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/tecnoglace_consulting/',
    },
    {
      id: 'twitter',
      label: 'Twitter',
      href: 'https://twitter.com/home',
    },
  ] as SocialLinkItem[],
  ogDefaultImage: '/assets/generated/home-about.webp',
};
