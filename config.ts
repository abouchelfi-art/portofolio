/**
 * BEST DESIGN — site settings. Everything the owner may need to change lives here.
 */
export const SITE = {
  name: 'BEST DESIGN',
  tagline: 'Creative Graphics',

  /**
   * Official logo files. Put the original files in `public/` and write their paths here,
   * e.g. onLight: 'logo.svg' (for white backgrounds) and onDark: 'logo-white.svg' (for dark blue).
   * The file is displayed untouched. While empty, the brand name is shown as plain text.
   */
  logo: {
    onLight: '',
    onDark: '',
  },

  phoneDisplay: '0774 17 76 23',
  phoneIntl: '+213774177623',
  whatsapp: '213774177623',
  facebook: 'https://www.facebook.com/profile.php?id=61558618837074',
  behance: 'https://www.behance.net/aboubakrchlefi',

  /**
   * Project-request form delivery.
   * - Empty endpoint: the request is sent to the studio's WhatsApp number above.
   * - With an endpoint, the form (including the reference file) is POSTed there and
   *   arrives by e-mail. Works with Web3Forms (endpoint 'https://api.web3forms.com/submit'
   *   + your accessKey) or Formspree (endpoint 'https://formspree.io/f/XXXX', no key).
   */
  form: {
    endpoint: '',
    accessKey: '',
    maxFileMb: 5,
  },
};

export function whatsappUrl(text: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const telUrl = `tel:${SITE.phoneIntl}`;
