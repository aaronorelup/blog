set -e
R=data/raw; C=clean
ffmpeg -v error -y -i $R/boats/boats.video-noaudio.mp4 -vf "drawbox=x=770:y=985:w=1150:h=95:color=black:t=fill:enable='lt(t,54.68)+between(t,56.72,58.679)',drawbox=x=620:y=620:w=1300:h=460:color=black:t=fill:enable='between(t,54.68,56.719)',drawbox=x=950:y=835:w=970:h=245:color=black:t=fill:enable='gte(t,58.68)'" -an -c:v libx264 -crf 17 -preset fast $C/boats.mp4
ffmpeg -v error -y -i $R/tuning/tuning.video-noaudio.mp4 -vf "drawbox=x=0:y=0:w=iw:h=ih:color=black:t=fill:enable='lt(t,2.5)+gte(t,183.0)'" -an -c:v libx264 -crf 17 -preset fast $C/tuning.mp4
for s in capo closer september standard; do cp $R/$s/$s.video-noaudio.mp4 $C/$s.mp4; done
echo SANITIZED
