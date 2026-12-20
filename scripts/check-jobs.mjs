// Read-only development smoke test. Start the dev server before running this file.
import assert from "node:assert/strict";
const base="http://localhost:3001/api/v1";
const read=async path=>{
 const res=await fetch(base+path);
 assert.equal(res.status,200,path);
 return (await res.json()).data;
};
assert.equal((await read("/health")).healthy,true);
assert.equal((await fetch(base+"/admin")).status,401);
assert.equal((await fetch(base+"/jobs",{method:"POST"})).status,405);
assert.equal((await fetch(base+"/jobs?batch=bad")).status,400);
const {items,pagination}=await read("/jobs");
assert.equal(items.length,Math.min(pagination.total,pagination.limit));
for(const item of items){
 const d=await read("/jobs/"+item.id);
 assert.equal(d.job_detail.title,item.title);
 assert.equal(d.id,item.id);
 assert.ok(!("_id" in d));
 if(!URL.canParse(d.job_detail.applyLink))console.warn("Review application link:",item.title);
}
if(items.length){
 const result=await read("/jobs?limit=1&exclude="+items[0].id);
 assert.equal(result.pagination.total,pagination.total-1);
 assert.ok(!result.items.some(x=>x.id===items[0].id));
}
console.log("Verified",items.length,"job details and access controls");
