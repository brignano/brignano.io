import { HOLIDAYS, SNOW_MONTHS } from "@/lib/holidays";
import { SCENE_IDS } from "@/lib/holiday-scenes";

/** What the visitor turned off: holiday ids, and "winter" for the snow. */
export const HOLIDAY_OFF_KEY = "holiday-themes-off";

/**
 * The pre-paint script for app/layout.tsx. Before the first frame it works out,
 * in the visitor's own calendar, whether it snows today and which holiday it
 * is, skips what they turned off, and marks <html>:
 *   data-winter          it is snowing
 *   data-snow-day        it could be ("christmas" in Christmas week), so the
 *                        header holds the off switch's place even while it's off
 *   data-holiday="<id>"  today's holiday, plus data-holiday-art if it has a scene
 * CSS uses these to hold every space from the start, so nothing jumps when the
 * page wakes up. The same answers go in `window.__season` for lib/use-holiday.ts,
 * so the two can't disagree. Christmas goes on and off with the snow.
 *
 * `?holiday=<id>` previews a holiday, `?holiday=winter` plain snow, and anything
 * else (like `?holiday=off`) shows none.
 */
export function holidayScript(): string {
  const num = ([m, d]: readonly [number, number]) => m * 100 + d;
  const days = JSON.stringify(HOLIDAYS.map((h) => [h.id, num(h.from), num(h.to)]));
  const art = JSON.stringify(SCENE_IDS);
  const snows = JSON.stringify(SNOW_MONTHS);
  return `(function(){try{var H=${days},r=document.documentElement,q=new URLSearchParams(location.search).get("holiday"),n=new Date(),m=n.getMonth()+1,k=m*100+n.getDate(),id=null,off=[];H.forEach(function(h){var a=h[1],b=h[2];if(q!==null?q===h[0]:a<=b?k>=a&&k<=b:k>=a||k<=b){id=h[0];if(q!==null)m=Math.floor(a/100)}});var w=q==="winter"||((q===null||id)&&${snows}.indexOf(m)>=0);if(q===null)try{off=JSON.parse(localStorage.getItem(${JSON.stringify(HOLIDAY_OFF_KEY)})||"[]")}catch(e){}var s=window.__season={snows:w,snow:w&&off.indexOf("winter")<0,today:id,holiday:id&&off.indexOf(id)<0?id:null};if(id==="christmas"&&!s.snow)s.holiday=null;if(w)r.setAttribute("data-snow-day",id==="christmas"?id:"");if(s.snow)r.setAttribute("data-winter","");if(s.holiday){r.setAttribute("data-holiday",s.holiday);if(${art}.indexOf(s.holiday)>=0)r.setAttribute("data-holiday-art","")}}catch(e){}})();`;
}
