#!/usr/bin/env bash
# Renders the case study's stills and films into lab/coins/out/.
#   npx vite --config lab/coins/vite.config.ts &     (first, in another shell)
#   bash lab/coins/render-all.sh stills|films|all [name prefix]
# Stills are drawn at twice the size and scaled down; films at 25 fps.
set -euo pipefail
cd "$(dirname "$0")/../.."
OUT=lab/coins/out
mkdir -p "$OUT"
R="node lab/coins/render.mjs"
what=${1:-all}
only=${2:-}

still() { # name query w h [t]
	if [[ -n $only && $1 != $only* ]]; then return; fi
	$R still "$2" "$OUT/$1.png" --w "$3" --h "$4" --dpr 2 --t "${5:-0}"
	ffmpeg -v error -y -i "$OUT/$1.png" -vf "scale=$(($3 * 5 / 4)):-2:flags=lanczos" -q:v 2 "$OUT/$1.jpg"
}
film() { # name query w h
	if [[ -n $only && $1 != $only* ]]; then return; fi
	# CRF 20 keeps a 10-second 1080p film under the page host's 15 MB a file.
	$R film "$2" "$OUT/$1.mp4" --w "$3" --h "$4" --fps 25 --resume 1 --crf 20
}

if [[ $what == stills || $what == all ]]; then
	still coinage-obverse 'scene=lineup&res=2048&quality=medium' 1920 1080
	still coinage-reverse 'scene=lineup&face=reverse&res=2048&quality=medium' 1920 1080
	still coinage-drawings 'scene=plates' 1920 1080
	still interface-scan 'scene=ui&res=1536&quality=medium' 1080 1350 2.62
	still interface-grid 'scene=ui&res=1536&quality=medium' 1080 1350 4.5
	still medal-obverse 'scene=medal&res=3072&quality=high' 1280 1600 3
	still medal-reverse 'scene=medal&face=reverse&res=3072&quality=high' 1280 1600 3
	still alphabet-capitals 'scene=hoard&res=1536&quality=medium' 1920 1080 0
	still alphabet-lowercase 'scene=hoard&res=1536&quality=medium' 1920 1080 4.8
	still legend-macro 'scene=inspect&coin=100&metal=gold&solid=1&env=warm&luster=1.0&bg=0b0605&finish=antique&res=4096&quality=high&tilt=0&pitch=-30&yaw=8&fill=2.3&cy=8.4&cx=-1&sweep=0.9&duration=8&dof=1&aperture=0.004&bloom=0.05&exposure=1.0' 1920 1080 3
	for w in 100 400 900; do
		t=$(python3 -c "import math; print(8*math.acos(1-2*($w-100)/800)/(2*math.pi))")
		still "weight-$w" "scene=restrike&res=2048&quality=medium" 1080 1080 "$t"
	done
fi
if [[ $what == films || $what == all ]]; then
	film restrike 'scene=restrike&res=1536&quality=medium&duration=8' 1080 1080
	film coinage-flip 'scene=lineup&flip=1&duration=12&res=2048&quality=medium' 1920 1080
	film medal-light 'scene=medal&duration=10&res=3072&quality=high' 1080 1350
	film alphabet-flip 'scene=hoard&duration=10&res=1536&quality=low' 1920 1080
	film interface 'scene=ui&duration=10&res=1536&quality=medium' 1080 1350
	film legend-macro 'scene=inspect&coin=100&metal=gold&solid=1&env=warm&luster=1.0&bg=0b0605&finish=antique&res=4096&quality=high&tilt=0&pitch=-30&yaw=8&fill=2.3&cy=8.4&cx=-1&sweep=1.1&duration=8&dof=1&aperture=0.004&bloom=0.05&exposure=1.0' 1920 1080
fi
