/* BP vessel */
function vessel2(){const cv=$('#cv2');if(!cv)return;const L=S.bp||[],b=L[L.length-1],st=b?bpb(b.s,b.d)[1]:'ok';scene(cv,{tint:{lo:'58,110,165',ok:'255,200,190',hi:'235,170,60',bad:'225,90,60'}[st],cells:14,n:0,sp:.6+(b?b.s:120)/120*.8,pulse:1,pp:b?b.s-b.d:40,stale:!b||Date.now()-b.t>24*3600e3})}
