/** Foto studio di Cloudinary (cloud v6nshhyd). Transformasi f_auto,q_auto,w_… agar ringan. */
const cld = (publicId: string, width: number) =>
  `https://res.cloudinary.com/v6nshhyd/image/upload/f_auto,q_auto,w_${width}/${publicId}`;

export const IMG = {
  hero: cld("efnxk3i1fqkpndeayuz8.jpg", 1400),
  studio: cld("dd5ueh0o6lvnb0n6clxi.jpg", 1200),
  prewedding: cld("ilbasvvobp88lbxpcpnc.jpg", 1000),
  graduation: cld("ztszpd6wctsxdy2dcdee.jpg", 1000),
  family: cld("rob3ifyjkmsjdoexqowb.jpg", 1000),
  print: cld("mulwmda4h78conzmk2ok.jpg", 1000),
};
