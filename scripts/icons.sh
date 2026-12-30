#!/usr/bin/env bash
# Every icon size from web/public/icon.svg, drawn by a real browser.
set -euo pipefail
cd "$(dirname "$0")/.."; T=$(mktemp -d); cp web/public/icon.svg "$T/"
sed 's/ rx="116"//' "$T/icon.svg" > "$T/full.svg"
python3 - "$T" <<'P'
import sys,re
t=sys.argv[1]; s=open(t+'/full.svg').read(); inner=re.search(r'<rect[^>]*/>(.*)</svg>',s,re.S).group(1)
H='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
open(t+'/mask.svg','w').write(f'{H}<rect width="512" height="512" fill="#1f3fd6"/><g transform="translate(66 66) scale(.742)">{inner}</g></svg>')
open(t+'/fore.svg','w').write(f'{H}<g transform="translate(92 92) scale(.64)">{inner}</g></svg>')
jobs=[('icon',192,'icon-192'),('icon',512,'icon-512'),('mask',512,'icon-maskable')]
for d,k in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items(): jobs+=[('icon',int(48*k),f'{d}-launcher'),('fore',int(108*k),f'{d}-fore')]
open(t+'/run.mjs','w').write("import{chromium}from'playwright';import{readFileSync}from'node:fs';const b=await chromium.launch(),p=await b.newPage();for(const[f,s,o]of "+repr([list(j) for j in jobs])+"){await p.setViewportSize({width:s,height:s});await p.setContent('<style>*{margin:0}svg{display:block;width:'+s+'px;height:'+s+'px}</style>'+readFileSync('/t/'+f+'.svg','utf8'));await p.screenshot({path:'/t/'+o+'.png',omitBackground:true})}await b.close()")
P
cp "$T/run.mjs" e2e/.icons.mjs; docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD:/w:ro" -v "$T:/t" -w /w mcr.microsoft.com/playwright:v1.64.1-noble node e2e/.icons.mjs; rm e2e/.icons.mjs
cp "$T"/icon-*.png web/public/; R=mobile/android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp "$T/$d-launcher.png" $R/mipmap-$d/ic_launcher.png; cp "$T/$d-launcher.png" $R/mipmap-$d/ic_launcher_round.png; cp "$T/$d-fore.png" $R/mipmap-$d/ic_launcher_foreground.png; done
rm -rf "$T"
