import { Design } from "@/types/design";

export interface PanelProps {
  design: Design;
  update: (patch: Partial<Design>) => void;
}
