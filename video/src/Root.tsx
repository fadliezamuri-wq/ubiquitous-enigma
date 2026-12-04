import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Kempen, KEMPEN_DURATION } from "./Kempen";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="KempenYapeim"
        component={Kempen}
        durationInFrames={KEMPEN_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
