const brandDirectory = '/images/brands';

const brandSources = {
  google: '/images/brands/google.png',
  otakucircle: '/images/otakucircle/logo.png',
};

export default function BrandMark({ brand, className }) {
  return <img src={brandSources[brand] ?? `${brandDirectory}/${brand}.svg`} className={className} alt="" loading="lazy" decoding="async" />;
}
