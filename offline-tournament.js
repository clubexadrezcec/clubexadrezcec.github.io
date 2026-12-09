/* Pure tournament rules used by the CEC offline workflow. */
(function(){
 'use strict';
 const balance=(id,prior)=>prior.reduce((n,p)=>n+(p.player1_id===id?1:p.player2_id===id?-1:0),0);
 function orient(a,b,prior){const x=balance(a,prior),y=balance(b,prior);return Math.abs(x-y+2)<=Math.abs(x-y-2)?{player1_id:a,player2_id:b,is_bye:false}:{player1_id:b,player2_id:a,is_bye:false};}
 function pairRound({format,enrolled,players,prior,rounds}){
  const roundNo=rounds.length?Math.max(...rounds.map(r=>r.round_number))+1:1;
  const list=[];
  if(format==='round_robin'){
   let ids=enrolled.map(x=>x.player_id);if(ids.length%2)ids.push(null);
   const n=ids.length;for(let k=1;k<roundNo;k++){const tail=ids.pop();ids.splice(1,0,tail);}
   for(let i=0;i<n/2;i++){const a=ids[i],b=ids[n-1-i];if(a&&b)list.push(orient(a,b,prior));else if(a||b)list.push({player1_id:a||b,player2_id:null,is_bye:true});}
  }else{
   let standings=enrolled.map(x=>({id:x.player_id,points:Number(x.points||0),rating:Number(players.find(p=>p.id===x.player_id)?.rating||1000)})).sort((a,b)=>b.points-a.points||b.rating-a.rating);
   const hadBye=new Set(prior.filter(p=>p.is_bye).map(p=>p.player1_id));
   if(standings.length%2){let ix=-1;for(let i=standings.length-1;i>=0;i--)if(!hadBye.has(standings[i].id)){ix=i;break;}if(ix<0)ix=standings.length-1;const bye=standings.splice(ix,1)[0];list.push({player1_id:bye.id,player2_id:null,is_bye:true});}
   const met=(a,b)=>prior.some(p=>(p.player1_id===a&&p.player2_id===b)||(p.player1_id===b&&p.player2_id===a));
   while(standings.length){const a=standings.shift();let ix=standings.findIndex(b=>!met(a.id,b.id));if(ix<0)ix=0;list.push(orient(a.id,standings.splice(ix,1)[0].id,prior));}
  }
  return {roundNo,pairings:list};
 }
 function pgRound(n){return n<0?-Math.round(-n):Math.round(n);}\n function elo(r1,r2,result,k=32){const e1=1/(1+Math.pow(10,(r2-r1)/400));const e2=1-e1;return {r1:pgRound(r1+k*(result-e1)),r2:pgRound(r2+k*((1-result)-e2))};}
 window.CECTournamentOffline={pairRound,elo,balance,orient};
})();