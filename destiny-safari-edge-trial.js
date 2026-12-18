/* Opt-in iPhone web trial: preserve native Safari scroll-edge effect.
   No overlay, background, shared header or installed-PWA changes. */
(function(){
 'use strict';
 const offset=new URLSearchParams(location.search).get('safari-edge-trial');
 if(!['16','32'].includes(offset))return;
 const iPhone=/iPhone|iPod/.test(navigator.userAgent)&&/AppleWebKit/.test(navigator.userAgent);
 if(!iPhone)return;
 const anchor=document.querySelector('body[data-goldy-common-shell] main>.header > [data-goldy-header-anchor]');
 if(!anchor)return;
 const modes=['standalone','fullscreen','minimal-ui'].map(mode=>matchMedia('(display-mode: '+mode+')'));
 const previous=anchor.style.getPropertyValue('padding-top'),priority=anchor.style.getPropertyPriority('padding-top');
 let applied=false;
 function apply(){
  if(navigator.standalone===true||modes.some(m=>m.matches)){
   if(applied){if(previous)anchor.style.setProperty('padding-top',previous,priority);else anchor.style.removeProperty('padding-top');applied=false;}
   return;
  }
  anchor.style.setProperty('padding-top',offset+'px','important');applied=true;
 }
 modes.forEach(m=>m.addEventListener?.('change',apply));
 window.addEventListener('pageshow',apply);
 apply();
})();
