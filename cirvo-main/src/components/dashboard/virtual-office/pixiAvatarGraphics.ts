import { Container, Graphics, Text } from "pixi.js";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

export interface AvatarVisualState {
  member: OfficeOnlineMember;
  isCurrentUser: boolean;
  isSelected: boolean;
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandRaised: boolean;
}

export function createAvatarContainer(state: AvatarVisualState): Container {
  const root = new Container();
  const scale = state.isCurrentUser ? 1.08 : 0.96;
  const bodyColor = Number((state.member.avatarBg || (state.isCurrentUser ? "#14b8a6" : "#6366f1")).replace("#", "0x"));
  const activeMedia = state.isCurrentUser && (state.isMicOn || state.isCameraOn);

  const g = new Graphics();

  // ظل
  g.ellipse(0, 2, 13, 5).fill({ color: 0x020617, alpha: 0.42 });

  // تمييز المحدد
  if (state.isSelected) {
    g.ellipse(0, 2, 18, 7.5).stroke({ color: 0x38bdf8, width: 2.2 });
  }

  // رجلين
  g.moveTo(-4.2, -8.5).lineTo(-4.8, 1).stroke({ color: 0x0f172a, width: 4, cap: "round" });
  g.moveTo(4.2, -8.5).lineTo(4.8, 1).stroke({ color: 0x0f172a, width: 4, cap: "round" });

  // ذراعين (اليسرى تترفع مع رفع اليد)
  g.moveTo(-8, -21);
  if (state.isHandRaised) {
    g.lineTo(-13.5, -37);
  } else {
    g.lineTo(-11.5, -10.5);
  }
  g.stroke({ color: bodyColor, width: 4.2, cap: "round" });

  g.moveTo(8, -21).lineTo(11.5, -10.5).stroke({ color: bodyColor, width: 4.2, cap: "round" });

  // الجذع
  g.roundRect(-8.5, -24, 17, 16, 5.5)
    .fill({ color: bodyColor })
    .stroke({ color: activeMedia ? 0x34d399 : 0xffffff, width: activeMedia ? 2.2 : 1.2, alpha: 0.85 });

  // رأس بدون شعر
  g.circle(0, -31.5, 7.8)
    .fill({ color: 0xfde68a })
    .stroke({ color: activeMedia ? 0x34d399 : 0xffffff, width: activeMedia ? 2.2 : 1.5 });

  if (activeMedia) {
    g.circle(10.5, -33.5, 3.8).fill({ color: state.isCameraOn ? 0x38bdf8 : 0x34d399 });
  }

  g.scale.set(scale);
  root.addChild(g);

  // الاسم
  const label = new Text({
    text: state.isCurrentUser ? `${state.member.name} (You)` : state.member.name,
    style: {
      fill: 0xf8fafc,
      fontSize: 10,
      fontWeight: "600",
    },
  });
  label.anchor.set(0.5, 0);
  label.position.set(0, 9 * scale);
  root.addChild(label);

  root.eventMode = "static";
  root.cursor = "pointer";
  return root;
}