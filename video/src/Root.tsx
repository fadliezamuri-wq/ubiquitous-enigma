import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { LahadDatu, TOTAL } from "./lahad-datu/LahadDatu";
import { Thumbnail } from "./lahad-datu/Thumbnail";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="PencerobohanLahadDatu"
        component={LahadDatu}
        durationInFrames={TOTAL}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ThumbnailLahadDatu"
        component={Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
