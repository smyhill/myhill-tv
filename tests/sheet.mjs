import sharp from "sharp";
for (const [name, paths] of [
  ["lot", [28, 29, 30, 31, 32, 33, 34].map((d) => "360-22-" + d + "-44")],
  ["pixel", [5, 13, 21, 29, 37, 45].map((s) => "360-08-31-" + s)],
]) {
  const images = await Promise.all(
    paths.map(async (file, i) => ({
      input: await sharp(process.env.WORK + "/" + file + ".png")
        .extract({ left: 10, top: 201, width: 340, height: 280 })
        .toBuffer(),
      left: (i % 3) * 345,
      top: Math.floor(i / 3) * 285,
    })),
  );
  await sharp({
    create: {
      width: 1035,
      height: 285 * Math.ceil(paths.length / 3),
      channels: 3,
      background: "#17171b",
    },
  })
    .composite(images)
    .toFile(process.env.WORK + "/" + name + ".png");
}
