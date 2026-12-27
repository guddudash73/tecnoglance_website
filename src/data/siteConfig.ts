export interface SocialLinkItem {
  label: string;
  href: string;
  id: 'linkedin' | 'facebook' | 'instagram' | 'twitter';
}

export const SITE_CONFIG = {
  name: 'Tecnoglance',
  legalName: 'Tecnoglance Consulting Pvt. Ltd.',
  shortDescription:
    'End-to-end data annotation, geospatial, LiDAR, AI, and software engineering services from Bhubaneswar, India.',
  url: 'https://www.tecnoglance.com',
  cin: 'U72900OR2016PTC025872',
  foundedYear: 2016,
  phone: '+91 97772 13043',
  phoneHref: 'tel:+919777213043',
  email: 'info@tecnoglance.com',
  emailHref: 'mailto:info@tecnoglance.com',
  address: {
    street: 'E-51 Infocity, Patia',
    city: 'Bhubaneswar',
    region: 'Odisha',
    postalCode: '751024',
    country: 'IN',
    full: 'E-51 Infocity, Patia, Bhubaneswar, Odisha 751024',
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
} as const;
