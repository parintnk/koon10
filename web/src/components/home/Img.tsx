import { getImageProps, type ImageProps } from 'next/image'
import { preload } from 'react-dom'

// ponytail: server-rendered <img> via getImageProps — same srcset/webp as next/image, without its
// client component (~8 kB gz of first-load JS). No blur placeholder/onLoad; use next/image if those are needed.
export function Img({ preload: pre, ...p }: ImageProps) {
  const { props } = getImageProps(p)
  if (pre) preload(props.src, { as: 'image', imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: 'high' })
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt comes through props
  return <img {...props} />
}
