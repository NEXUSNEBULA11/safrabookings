import http from "node:http"; import {handle} from "../src/index.js";
http.createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);
 const r=await handle(new Request("http://localhost"+req.url,{method:req.method,headers:req.headers,body:["GET","HEAD"].includes(req.method)?undefined:Buffer.concat(chunks)}));
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}).listen(8787,()=>console.log("http://localhost:8787/mcp"));
