import { holidayRanges } from "@/lib/holidays";
import { SCENE_IDS } from "@/lib/holiday-scenes";
import { PAGE_HOLIDAY_IDS } from "@/lib/holiday-pages";

export const HOLIDAY_OFF_KEY = "holiday-themes-off";

/**
 * The pre-paint script for app/layout.tsx. Before the first frame it works
 * out today's holiday in the visitor's own calendar, skips one they closed,
 * and marks <html> with `data-holiday="<id>"` (plus `data-holiday-art` when
 * it has a drawn scene). CSS uses that to colour the logo cursor and to hold
 * the band's space on the home page, so the scene appearing after hydration
 * never moves the page (ADR-0007). It also leaves the answer in
 * `window.__holiday` (and `window.__holidayToday`, closed or not) for lib/use-holiday.ts, so the two can't disagree. `data-holiday-switch` holds
 * the header switch's space, on or off (components/holiday-toggle.tsx).
 *
 * The windows are worked out at build time for a few years around the build
 * (the hand-listed Hindu dates and the browser calendars both live in
 * lib/holidays.ts); the alternation rule copies `activeHoliday`.
 * `?holiday=<id>` previews one; anything else (like `?holiday=off`) shows none.
 */
export function holidayScript(buildYear = new Date().getFullYear()): string {
  const ranges = JSON.stringify(
    holidayRanges([buildYear - 1, buildYear, buildYear + 1, buildYear + 2]),
  );
  const art = JSON.stringify(SCENE_IDS);
  return `(function(){try{var R=${ranges},A=${art},r=document.documentElement,q=new URLSearchParams(location.search).get("holiday"),n=new Date(),y=n.getFullYear(),k=y*10000+(n.getMonth()+1)*100+n.getDate(),id=null;if(q!==null){id=null;for(var j=0;j<R.length;j++)if(R[j][0]===q)id=q;window.__holidayToday=id}else{var o=[];for(var i=0;i<R.length;i++){if(k>=R[i][1]&&k<=R[i][2]&&o.indexOf(R[i][0])<0)o.push(R[i][0])}if(o.length){var t=new Date(y,n.getMonth(),n.getDate()),doy=Math.floor((t-new Date(y,0,0))/864e5);id=o[doy%o.length]}window.__holidayToday=id;var off=[];try{off=JSON.parse(localStorage.getItem(${JSON.stringify(HOLIDAY_OFF_KEY)})||"[]")}catch(e){}if(id&&off.indexOf(id)>=0)id=null}window.__holiday=id;if(${JSON.stringify(PAGE_HOLIDAY_IDS)}.indexOf(window.__holidayToday)>=0)r.setAttribute("data-holiday-switch","");if(id){r.setAttribute("data-holiday",id);if(A.indexOf(id)>=0)r.setAttribute("data-holiday-art","")}}catch(e){}})();`;
}
