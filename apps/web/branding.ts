import { tokens, type Profile } from './workspace.js';

type Theme = Profile['theme'];
export const name = ['دائرة','DAIRA'] as const;

// The two supplied drawings share a centre at (512,428). Reserve more of the
// canvas for the mark on a tab. Fine copper traces merge below header size.
export function markSpec(theme: Theme, size: number) {
  if (!Number.isSafeInteger(size) || size<=0) throw new RangeError('Icon size');
  const p=tokens[theme], paper=theme==='daylight-classroom';
  const inks = {
    'lab-bench':['#ffbedc',p.accent,'#7fdfff'],
    'midnight-navy':['#c6dcff',p.accent,'#54f1fd'],
    phosphor:['#dcffbe',p.accent,'#54f8c4'],
    'daylight-classroom':['#19254c','#344674','#152243'],
  }[theme];
  const small=size<32, full=size>=96;
  return {
    paper, inks, background:paper?p.panel:p.base,
    detail:small?'small':full?'full':'medium',
    stroke:small?46:full?14:24, span:small?656:full?720:682,
  };
}

// Original paths traced from Fajer's drawings. No lettering or dimensions
// in the mark. Each track ends at a round pad.
const routes = [
  ['M311 242H364L395 221',395,221],
  ['M335 242L366 211L422 187L443 198L466 194V151M485 151V190',0,0],
  ['M427 227L485 210L523 171Q604 176 657 217',657,217],
  ['M501 231L535 192Q608 200 661 246',661,246],
  ['M551 213Q608 221 657 267H684V209M684 267Q715 298 730 342',551,213],
  ['M650 286H676L697 317',697,317],
  ['M312 432L278 399Q282 325 321 289',321,289],
  ['M298 391Q307 310 379 255',379,255],
  ['M345 266H312Q270 316 260 386',260,386],
  ['M275 431L295 451Q303 512 335 555',335,555],
  ['M230 417L278 463Q290 535 327 576H383',0,0],
  ['M261 479Q275 550 318 595H373Q419 634 467 642',261,479],
  ['M307 618H371Q417 656 486 664L529 620',0,0],
  ['M368 641Q427 681 500 685L539 644Q574 640 604 628M565 640L570 661M580 636L585 654M594 632L600 650',368,641],
  ['M539 683Q625 675 681 618H721',539,683],
  ['M611 594L627 636Q682 606 714 547',714,547],
  ['M622 584L629 610L677 569',677,569],
  ['M680 589H711',711,589],
] as const;

export function drawMark(c: CanvasRenderingContext2D, theme: Theme, size: number, Path=Path2D) {
  const {inks,background,detail,stroke,span,paper}=markSpec(theme,size);
  const small=detail==='small', full=detail==='full';
  c.save();
  c.fillStyle=background;
  c.fillRect(0,0,size,size);
  c.scale(size/span,size/span);
  c.translate(span/2-512,span/2-428);
  c.lineCap='round';
  c.lineJoin='round';
  const ink=c.createLinearGradient(276,268,792,544);
  inks.forEach((colour,i)=>ink.addColorStop(i/2,colour));
  c.strokeStyle=c.fillStyle=ink;
  function trace(path:string, width:number) {
    c.lineWidth=width;
    c.stroke(new Path(path));
  }
  function pad(x:number,y:number,r:number) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  const outer=small?'M758 290A282 282 0 1 0 743 589':'M783 353A282 282 0 1 0 770 542';
  const inner='M703 389A195 195 0 1 0 699 482';
  const orbit=small?'M699 482C798 529 846 458 752 388':'M699 482C802 522 831 460 735 384';
  if (full && !paper) {
    c.save();
    c.globalAlpha=.26;
    c.shadowColor=inks[1]!;
    c.shadowBlur=size*.033;
    trace(outer,22); trace(inner,21); trace(orbit,36);
    c.restore();
  }
  trace(outer,stroke);
  trace(inner,stroke);
  trace(orbit,stroke*(full?1.9:1.22));
  if (full) {
    c.save();
    c.strokeStyle=paper?'#ffffffa6':'#fffaff75';
    trace(outer,8); trace(inner,8); trace(orbit,17);
    c.restore();
  }
  if (small) {
    pad(758,290,34); pad(743,589,34);
  } else {
    pad(783,353,full?18:24); pad(770,542,full?18:24);
    if (full) {
      for(const [path,x,y] of routes) {
        trace(path,6);
        if (x) pad(x,y,8);
      }
      for(const [x,y] of [[730,342],[467,642],[707,263],[427,227],[275,431],[738,312]] as const) pad(x,y,8);
      trace('M707 263L738 312',6);
      c.fillStyle=paper?'#fafbff88':'#ffffff60';
      pad(783,353,14); pad(770,542,14);
      c.fillStyle=background;
      for(const [x,y] of [[551,213],[260,386],[275,431],[711,589],[677,569]] as const) pad(x,y,3.5);
    } else {
      trace('M318 292Q334 265 365 244L416 216L470 203L500 176Q600 175 672 249',12);
      trace('M276 381Q252 482 336 583L393 601Q462 645 521 644',12);
      trace('M422 665Q565 712 683 599',12);
      for(const [x,y] of [[318,292],[672,249],[276,381],[521,644],[683,599]] as const) pad(x,y,15);
    }
  }
  c.restore();
}
