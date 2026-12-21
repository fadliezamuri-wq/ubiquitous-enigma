import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { LahadDatu, TOTAL } from "./lahad-datu/LahadDatu";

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
    </>
  );
};
