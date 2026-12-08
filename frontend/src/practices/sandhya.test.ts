import { expect, it } from "vitest";
import { sandhyaForTime } from "./sandhya";

it.each([
  ["05:30", "sandhya_pratah"],
  ["10:59", "sandhya_pratah"],
  ["12:15", "sandhya_madhyahnika"],
  ["18:20", "sandhya_sayam"],
])("%s -> %s", (t, p) => expect(sandhyaForTime(t)).toBe(p));
