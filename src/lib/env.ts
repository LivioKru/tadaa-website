/** Build-time flags. Preview mode is the safe default until the site officially launches. */
export const isPreview = (process.env.SITE_PREVIEW ?? 'true') !== 'false';
