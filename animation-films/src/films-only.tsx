// Entry that registers only the films in src/films, so rendering them doesn't load the 39 styles' web fonts.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DUR, FPS, H, W } from "./story";
import { FILMS } from "./films";

const FilmsRoot: React.FC = () => (
  <>
    {FILMS.map((f) => (
      <Composition key={f.id} id={f.id} component={f.component} durationInFrames={f.durationInFrames ?? DUR}
        fps={FPS} width={f.width ?? W} height={f.height ?? H} />
    ))}
  </>
);
registerRoot(FilmsRoot);
