"use client";

import { useState } from "react";
import { SAMPLE_LINK } from "@/constants/content";
import { Look } from "@/constants/looks";
import { useDesign } from "@/hooks/useDesign";
import { loadScene } from "@/utils/images";
import { buildPayload, ContentFields, ContentType } from "@/utils/payload";
import { applyLook, shuffleDesign } from "@/utils/restyle";
import Credits from "./Credits";
import ColorPanel from "./panels/ColorPanel";
import DepthPanel from "./panels/DepthPanel";
import FramePanel from "./panels/FramePanel";
import PatternPanel from "./panels/PatternPanel";
import PicturePanel from "./panels/PicturePanel";
import StartPanel from "./panels/StartPanel";
import Stage from "./Stage";
import TabRail, { PANEL_ID, TabId } from "./TabRail";
import Wordmark from "./Wordmark";

const PANELS = {
  pattern: PatternPanel,
  color: ColorPanel,
  picture: PicturePanel,
  depth: DepthPanel,
  frame: FramePanel,
};

export default function Studio() {
  const { design, update, undo, redo, canUndo, canRedo } = useDesign();
  const [tab, setTab] = useState<TabId>("start");
  const [type, setType] = useState<ContentType>("link");
  const [fields, setFields] = useState<ContentFields>({});

  const content = buildPayload(type, fields);
  const Panel = tab === "start" ? null : PANELS[tab];

  const pickLook = async (look: Look) => {
    const sample = look.scene ? await loadScene(look.scene) : null;
    update(applyLook(design, look, sample));
  };

  return (
    <div className="flex flex-col lg:h-dvh lg:flex-row-reverse">
      <Stage
        text={content || SAMPLE_LINK}
        isSample={!content}
        design={design}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onShuffle={() => update(shuffleDesign(design))}
        onChange={update}
      />
      <div className="flex flex-col bg-panel lg:flex-row">
        <TabRail active={tab} onChange={setTab} />
        <div
          id={PANEL_ID}
          role="tabpanel"
          className="relative px-4 pt-5 lg:w-[26.5rem] lg:overflow-y-auto lg:px-6"
        >
          <Wordmark shape={design.moduleShape} />
          <div className="mt-8">
            {Panel ? (
              <Panel design={design} update={update} />
            ) : (
              <StartPanel
                type={type}
                fields={fields}
                onType={setType}
                onField={(key, value) =>
                  setFields((all) => ({ ...all, [key]: value }))
                }
                onLook={pickLook}
              />
            )}
          </div>
          <Credits />
        </div>
      </div>
    </div>
  );
}
