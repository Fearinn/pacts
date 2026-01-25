import { Manager, SlotStock } from "../../../bga-cards";
import { Card } from "../Cards";

export interface ITimeMarker {
  manager: Manager<Card>;
  stocks: {
    board: SlotStock<Card>;
  };
}
