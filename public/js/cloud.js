import {firebaseConfig,recaptchaEnterpriseSiteKey,region} from '../firebase-config.js';
export const configured=Boolean(firebaseConfig.apiKey&&firebaseConfig.authDomain&&firebaseConfig.projectId&&firebaseConfig.appId&&recaptchaEnterpriseSiteKey);
let connection;
export async function cloud(){
 if(!configured)throw Error('Cloud services are not configured. Local shopping and order export remain available.');
 if(!connection)connection=(async()=>{
 const base='https://www.gstatic.com/firebasejs/11.10.0/';
 const [app,auth,check,functions]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-app-check.js'),import(base+'firebase-functions.js')]);
 const instance=app.initializeApp(firebaseConfig);check.initializeAppCheck(instance,{provider:new check.ReCaptchaEnterpriseProvider(recaptchaEnterpriseSiteKey),isTokenAutoRefreshEnabled:true});
 const a=auth.getAuth(instance);await auth.setPersistence(a,auth.browserSessionPersistence);await a.authStateReady();
 const f=functions.getFunctions(instance,region);return {a,auth,call:async(name,data={})=>(await functions.httpsCallable(f,name)(data)).data};})();
 try{return await connection}catch(e){connection=null;throw e;}
}
export async function signIn(c,kind,email,password){
 try{if(kind==='google')return await c.auth.signInWithPopup(c.a,new c.auth.GoogleAuthProvider());return await c.auth.signInWithEmailAndPassword(c.a,email,password)}catch(e){if(e.code!=='auth/multi-factor-auth-required')throw e;const resolver=c.auth.getMultiFactorResolver(c.a,e);const hint=resolver.hints.find(h=>h.factorId===c.auth.TotpMultiFactorGenerator.FACTOR_ID);if(!hint)throw Error('No authenticator factor available. Contact your account administrator.');const code=prompt('Enter your 6-digit authenticator code');if(!/^\d{6}$/.test(code||''))throw Error('Authenticator code required.');return resolver.resolveSignIn(c.auth.TotpMultiFactorGenerator.assertionForSignIn(hint.uid,code));}
}
