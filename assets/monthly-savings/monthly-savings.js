document.querySelectorAll('.bln-stays').forEach(section=>{
 const track=section.querySelector('.bln-stay-track');
 const buttons=section.querySelectorAll('button');
 const update=()=>{buttons[0].disabled=track.scrollLeft<2;buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;};
 buttons.forEach((button,i)=>button.addEventListener('click',()=>track.scrollBy({left:(i?1:-1)*(track.children[1].offsetLeft-track.children[0].offsetLeft),behavior:'instant'})));
 track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);update();
});