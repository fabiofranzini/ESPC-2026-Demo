import * as React from 'react';

interface INewsThumbnailProps {
  src?: string;
  className: string;
  fallbackClassName: string;
  fallbackIcon: React.ReactElement;
}

export const NewsThumbnail: React.FunctionComponent<INewsThumbnailProps> = ({
  src, className, fallbackClassName, fallbackIcon
}) => {
  const [failed, setFailed] = React.useState(false);
  if (!src || failed) {
    return <span className={fallbackClassName} aria-hidden="true">{fallbackIcon}</span>;
  }

  return <img className={className} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
};
