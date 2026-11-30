import {visitorPost,verified,json,visitorConfig} from '../../server/visitor-security.js'
export const onRequestPost=({request,env})=>visitorPost(request,env)
export async function onRequestGet({request,env}){if(new URL(request.url).hostname!=='simonai.pages.dev')return json({ok:false},404);try{return json({verified:await verified(request,env),sitekey:visitorConfig.sitekey})}catch{return json({verified:false,sitekey:visitorConfig.sitekey},503)}}
