'use strict'
const languages=['zh-CN','zh-TW','ja','en','es']
let locale=0
const strings={
  chord1:['和音1','和音1','和音1','Chord 1','Acorde 1'],
  chord2:['和音2','和音2','和音2','Chord 2','Acorde 2'],
  cutDisc:['切割图 · 24 环','切割圖 · 24 環','加工中 · 24 列','Cutting · 24 rings','Corte · 24 anillos'],
  mountedDisc:['装机图 · 24 环','裝機圖 · 24 環','装着時 · 24 列','Mounted · 24 rings','Montado · 24 anillos'],
  ledTitle:['分轨 LED','分軌 LED','列別 LED','LED lanes','Pistas LED'],
  clearLED:['全灭','全滅','全消灯','All off','Apagar'],
  strum:['按住齐奏','按住齊奏','長押しで合奏','Hold to play','Mantén pulsado'],
  chordTip:['按住和弦键试听，松开保留选灯。点编号可自由组合。','按住和弦鍵試聽，鬆開保留選燈。點編號可自由組合。','コードを長押しして試聴。離すと点灯を維持。番号で各列を切り替えます。','Hold a chord to listen. Release to keep its LEDs on. Tap numbers to mix lanes.','Mantén un acorde para oírlo. Al soltarlo quedan los LED encendidos. Toca los números para combinarlos.'],
  ledHint:['扫过亮轨 · 暗场靠近右上灯列更响','掃過亮軌 · 暗場靠近右上燈列更響','光の列をなぞる · 暗転時は右上の LED 付近で強く','Sweep across lit rings · In the dark, aim near the LEDs','Barre los anillos iluminados cerca de los LED'],
  slotNote:['✦ 含一个加长孔，按实体孔计数。改孔数或调音写入后该环改用等距孔。','✦ 含一個加長孔，按實體孔計數。改孔數或調音寫入後該環改用等距孔。','✦ は長い穴が1つある列。穴数の変更や調律の書き込みで等間隔になります。','✦ includes one long slot. Editing the count or tuning a lane replaces it with equal spacing.','✦ incluye una ranura larga. Al editar la cantidad o afinar la pista, se usa un espaciado uniforme.'],
  drawNote:['按照片推算，导出所有轨道，选灯不影响图纸。默认尺寸仅作参考。','按照片推算，匯出所有軌道，選燈不影響圖紙。預設尺寸僅供參考。','写真から推定。点灯に関係なく全列を出力。既定の寸法は参考値です。','Estimated from photos. All lanes export regardless of LEDs. Default dimensions are illustrative.','Estimación basada en fotos. Se exportan todas las pistas, incluso las apagadas. Las medidas son orientativas.'],
  defaultSize:['恢复参考尺寸','恢復參考尺寸','参考寸法に戻す','Restore reference size','Restaurar medidas de referencia'],
  guideChord:['和音1、2 按照片推算，每环单独配灯。Z、X、C、V、B 选相对和弦并试听，松开保留灯光。拖动光 Pick 扫弦，空格齐奏。音名随转速变化，约号表示由常规孔距推算的频率，加长孔还会带来其他谱线。','和音1、2 按照片推算，每環單獨配燈。Z、X、C、V、B 選相對和弦並試聽，鬆開保留燈光。拖動光 Pick 掃弦，空格齊奏。音名隨轉速變化，約號表示由常規孔距推算的頻率，加長孔還會帶來其他譜線。','和音1と2は写真から推定。各列に LED を配置。Z・X・C・V・B で相対コードを試聴し、離しても点灯を維持。光ピックで掃引、スペースで同時発音。音高は回転数で変化し、≈ は通常の穴間隔に基づく推定値です。長い穴では他の周波数も生じます。','Chord 1 and 2 are photo estimates with one LED per lane. Hold Z, X, C, V or B to try a relative chord. Release to keep the lights on, sweep with the pick or hold Space to mix all lit lanes. Pitch follows speed. ≈ uses regular spacing. Long slots introduce other frequencies too.','Acorde 1 y 2 se estimaron a partir de fotos, con un LED por pista. Z, X, C, V y B prueban acordes relativos y dejan las luces encendidas. Barre con la púa o mantén Espacio para tocar juntas las pistas. El tono depende de las RPM. ≈ se basa en el paso habitual. Las ranuras largas generan otras frecuencias.'],
  title:["风扇琴","風扇琴","扇風琴","Electric Fan Harp","Arpa de ventilador"],
  lang:["界面语言","介面語言","表示言語","Language","Idioma"],
  resetAll:["一键复位","全部重設","全てリセット","Reset all","Restablecer todo"],
  done:["已恢复默认参数","已恢復預設參數","初期設定に戻しました","Defaults restored","Valores iniciales restaurados"],
  help:["演奏指南","演奏指南","演奏ガイド","How to play","Cómo tocar"],
  export:["导出图纸","匯出圖面","図面の出力","Export drawing","Exportar plano"],
  author:["作者 · B站","作者 · B站","作者 · Bilibili","Creator · Bilibili","Autor · Bilibili"],
  stage:["风扇琴试奏区","風扇琴試奏區","扇風琴の演奏エリア","Fan harp stage","Zona de interpretación"],
  light:["切换暗场与明场","切換暗場與明場","明暗を切り替える","Switch lighting","Cambiar iluminación"],
  dark:["暗场","暗場","暗転","Dark","Oscuro"],
  bright:["明场","明場","明転","Light","Claro"],
  dial:["滚动鼠标或上下拖动调压","使用滾輪或上下拖曳調壓","ホイールか上下ドラッグで電圧調整","Scroll or drag up and down to change voltage","Usa la rueda o arrastra en vertical para cambiar el voltaje"],
  hint:["按住左键滑动演奏 · 滚轮推弦","按住左鍵滑動演奏 · 滾輪推弦","左ドラッグで演奏 · ホイールでベンド","Click and drag to play · Scroll to bend","Arrastra para tocar · Rueda para variar el tono"],
  touch:["按住扇面，向内或向外滑动演奏","按住扇面，向內或向外滑動演奏","指で円盤をなぞって演奏","Slide across the disc to play","Desliza el dedo por el disco para tocar"],
  play:["演奏","演奏","演奏","Play","Tocar"],
  edit:["扇叶","扇葉","円盤","Disc","Disco"],
  tune:["调音","調音","調律","Tune","Afinar"],
  fx:["效果器","效果器","エフェクト","Effects","Efectos"],
  pickup:["光 PICK","光 PICK","光ピック","LIGHT PICK","PÚA ÓPTICA"],
  gear:["风速档位","風速檔位","風量","Fan speed","Velocidad"],
  off:["停","停","切","Off","Parar"],
  low:["弱","弱","弱","Low","Baja"],
  mid:["中","中","中","Mid","Media"],
  high:["强","強","強","High","Alta"],
  volt:["调压器","調壓器","電圧調整","Voltage","Voltaje"],
  bend:["推弦","推弦","ベンド","Pitch bend","Bending"],
  volume:["输出音量","輸出音量","音量","Volume","Volumen"],
  templates:["扇叶模板","扇葉範本","円盤テンプレート","Disc templates","Plantillas de disco"],
  dwg:["改良版","改良版","改良版","Modified","Mejorada"],
  book:["经典版","經典版","クラシック版","Classic","Clásica"],
  equal:["十二平均律近似","十二平均律近似","十二平均律近似","Approx. 12-TET","12-TET aprox."],
  just:["纯律","純律","純正律","Just intonation","Afinación justa"],
  custom:["自定义","自訂","カスタム","Custom","Personalizada"],
  count:["轨道数量","軌道數量","リング数","Ring count","Número de anillos"],
  rings:["{0} 环","{0} 環","{0} リング","{0} rings","{0} anillos"],
  width:["孔宽占比","孔寬占比","開口率","Open width","Apertura"],
  holes:["每环孔数","每環孔數","各リングの穴数","Holes per ring","Orificios por anillo"],
  order:["由内向外 · 1–192","由內向外 · 1–192","内側から · 1–192","Inside out · 1–192","Del centro · 1–192"],
  reset:["恢复当前模板","還原目前範本","この円盤を初期化","Reset this template","Restablecer plantilla"],
  target:["目标音高","目標音高","目標音高","Target pitch","Tono deseado"],
  example:["支持音名或频率，如 F#4、Bb3、440 Hz","輸入音名或頻率，如 F#4、Bb3、440 Hz","音名または周波数を入力（F#4、Bb3、440 Hz）","Enter a note or frequency, e.g. F#4, Bb3 or 440 Hz","Indica una nota o frecuencia, p. ej. F#4, Bb3 o 440 Hz"],
  best:["建议孔数","建議孔數","推奨穴数","Suggested holes","Orificios sugeridos"],
  dest:["写入轨道","套用至軌道","適用先","Apply to ring","Anillo de destino"],
  inside:["由内向外","由內向外","内側から","Inside out","Desde el centro"],
  apply:["应用孔数","套用孔數","穴数を適用","Apply hole count","Aplicar cantidad"],
  adjust:["应用并微调电压","套用並微調電壓","適用して電圧も調整","Apply and fine-tune voltage","Aplicar y ajustar el voltaje"],
  adjustTo:["应用并调至 {0} V","套用並調至 {0} V","適用して {0} V に調整","Apply and set {0} V","Aplicar y ajustar a {0} V"],
  ideal:["理论 {0} 孔","理論 {0} 孔","理論値 {0} 穴","Ideal {0}","Ideal {0}"],
  cents:["音分","音分","セント","cents","cents"],
  range:["当前转速下超出 1–192 孔范围，请调整转速或音高。","目前轉速下超出 1–192 孔範圍，請調整轉速或音高。","穴数が 1～192 の範囲外です。回転数か音高を変えてください。","Outside 1–192 holes. Change speed or pitch.","Fuera del intervalo de 1 a 192 orificios. Cambia la velocidad o el tono."],
  badNote:["请输入有效音名或大于 0 且不超过 24000 Hz 的频率。","請輸入有效音名或大於 0 且不超過 24000 Hz 的頻率。","音名、または 0 Hz より大きく 24000 Hz 以下の周波数を入力してください。","Enter a note or a positive frequency up to 24000 Hz.","Escribe una nota o una frecuencia positiva de hasta 24000 Hz."],
  stopped:["风扇已停止，请先选择风速档位。","風扇已停止，請先選擇風速檔位。","停止中です。風量を選んでください。","The fan is off. Select a speed first.","El ventilador está parado. Elige una velocidad."],
  allRings:["微调电压会同时改变所有轨道的音高。","微調電壓會同時改變所有軌道的音高。","電圧を変えると全リングの音高が変わります。","Voltage changes the pitch of every ring.","El voltaje cambia el tono de todos los anillos."],
  voltageRange:["精调所需电压超出 160–240 V，可先换档。","微調所需電壓超出 160–240 V，可先換檔。","必要な電圧が 160～240 V の範囲外です。風量を変えてください。","Required voltage outside 160–240 V. Try a different speed.","El voltaje necesario está fuera de 160–240 V. Cambia la velocidad."],
  ringOption:["第 {0} 环 · {1} 孔","第 {0} 環 · {1} 孔","リング {0} · {1} 穴","Ring {0} · {1} holes","Anillo {0} · {1} orificios"],
  applied:["已应用至第 {0} 环 · {1} 孔 · {2} Hz","已套用至第 {0} 環 · {1} 孔 · {2} Hz","リング {0} に適用 · {1} 穴 · {2} Hz","Ring {0} updated · {1} holes · {2} Hz","Anillo {0} actualizado · {1} orificios · {2} Hz"],
  tone:["音色预设","音色預設","プリセット","Tone preset","Preajuste"],
  modified:["已修改","已修改","変更済み","Edited","Modificado"],
  roar:["电器嘶吼","電器嘶吼","電器の咆哮","Electric roar","Rugido eléctrico"],
  live:["现场主音","現場主音","ライブリード","Live lead","Solista en vivo"],
  dry:["光电原声","光電原聲","光電原音","Dry optical signal","Señal óptica limpia"],
  fuzz:["粗粒失真","粗粒失真","ファズ","Gritty fuzz","Fuzz áspero"],
  space:["空灵回响","空靈迴響","浮遊エコー","Ambient echo","Eco etéreo"],
  drive:["过载失真","過載失真","歪み","Overdrive","Saturación"],
  metal:["金属共鸣","金屬共鳴","金属共鳴","Metallic resonance","Resonancia metálica"],
  motor:["电机杂音","馬達雜音","モーターノイズ","Motor noise","Ruido del motor"],
  harmonics:["高次泛音","高次泛音","高次倍音","Upper harmonics","Armónicos superiores"],
  brightness:["明亮度","明亮度","明るさ","Brightness","Brillo"],
  glide:["滑音时间","滑音時間","ポルタメント","Glide time","Tiempo de transición"],
  vibrato:["颤音深度","顫音深度","ビブラートの深さ","Vibrato depth","Intensidad del vibrato"],
  echo:["延迟","延遲","ディレイ","Delay","Retardo"],
  room:["混响","殘響","リバーブ","Reverb","Reverberación"],
  restore:["恢复预设","還原預設","プリセットを初期化","Reset preset","Restaurar preajuste"],
  close:["关闭","關閉","閉じる","Close","Cerrar"],
  guide1:["将光 Pick 顶端的红点对准孔环，按住左键或用手指滑动。普通扇叶在暗场中越靠近右上方的灯泡，声音越响。明场各处拾音一致。松开后，回声与混响自然消退。","將光 Pick 頂端的紅點對準孔環，按住左鍵或用手指滑動。普通扇葉在暗場中越靠近右上方的燈泡，聲音越響。明場各處拾音一致。鬆開後，回聲與殘響自然消退。","光ピックの赤い点を穴の列に合わせ、左ドラッグまたは指でなぞります。通常の円盤では暗転時に右上の電球に近いほど音が大きくなり、明転時はどこでも同じ音量です。離すと残響が消えていきます。","Place the red tip of the light pick over a ring. Hold the left mouse button or slide a finger to play. On standard discs in the dark, the sound gets louder near the bulb at the upper right. In the light, sensitivity is uniform. Echo and reverb fade after release.","Coloca la punta roja de la púa sobre un anillo y arrastra con el botón izquierdo o el dedo. En discos normales con poca luz suena más fuerte cerca de la bombilla superior derecha. En modo claro la sensibilidad es uniforme. El eco se desvanece al soltar."],
  guide2:["用 1、2、3 切换弱、中、强档，0 停转。滚动鼠标滚轮调压，按住 Shift 可精调。转速随电压线性变化，画面慢放以便观察。","用 1、2、3 切換弱、中、強檔，0 停轉。使用滑鼠滾輪調壓，按住 Shift 可微調。轉速隨電壓線性變化，畫面慢放以便觀察。","1・2・3 で弱・中・強、0 で停止。ホイールで電圧を変え、Shift を押しながら微調整します。回転数は電圧に比例し、画面ではゆっくり回転します。","Press 1, 2 or 3 for low, medium or high speed. Press 0 to stop. Scroll to change voltage, holding Shift for fine adjustments. Speed scales linearly with voltage. The animation is slowed for visibility.","Pulsa 1, 2 o 3 para cambiar la velocidad y 0 para parar. Ajusta el voltaje con la rueda y mantén Shift para afinar. La velocidad varía linealmente con el voltaje. La animación se muestra a cámara lenta."],
  guide3:["也可以上下拖动握把上的调压轮。试奏区右上角可切换暗场和明场，灯光不影响音高。","也可以上下拖曳握把上的調壓輪。試奏區右上角可切換暗場和明場，燈光不影響音高。","グリップのダイヤルを上下にドラッグしても調整できます。右上の照明切替で音高は変わりません。","You can also drag the dial on the handle vertically. Switch lighting at the upper right without changing pitch.","También puedes arrastrar el mando del mango en vertical. La iluminación se cambia arriba a la derecha y no afecta al tono."],
  guide4:["改良版和经典版初始为八环。每增加八环，音高上升一个八度，依次为 D、E、F、G、A、降 B、B、C。经典版按纯律扩展，改良版按十二平均律扩展，孔数取整。","改良版與經典版初始為八環。每增加八環，音高上升一個八度，依序為 D、E、F、G、A、降 B、B、C。經典版依純律擴展，改良版依十二平均律擴展，孔數取整。","改良版とクラシック版の基本は 8 リングです。8 リングごとに D、E、F、G、A、B♭、B、C の順で 1 オクターブ上がります。クラシック版は純正律、改良版は十二平均律で拡張し、穴数は整数に丸めます。","Modified and Classic start with eight rings. Each extra set adds an octave in the order D, E, F, G, A, B♭, B, C. Classic uses just intonation and Modified uses equal temperament, rounded to whole holes.","La versión mejorada y la clásica parten de ocho anillos. Cada grupo adicional sube una octava en el orden D, E, F, G, A, B♭, B, C. La versión clásica usa afinación justa y la mejorada, temperamento igual. La cantidad de orificios se redondea."],
  guide5:["调音时，所需孔数等于目标频率 × 60 ÷ 转速。音名以 A4 = 440 Hz 为准，音分显示实际音高与目标的差距。调压会改变所有环的音高。","調音時，所需孔數等於目標頻率 × 60 ÷ 轉速。音名以 A4 = 440 Hz 為準，音分顯示實際音高與目標的差距。調壓會改變所有環的音高。","穴数は目標周波数 × 60 ÷ 毎分回転数です。A4 = 440 Hz を基準に、目標とのずれをセントで表示します。電圧は全リングの音高に影響します。","Holes = target frequency × 60 ÷ RPM. Notes use A4 = 440 Hz. Cents show the difference from the target. Voltage changes pitch on all rings.","Orificios = frecuencia deseada × 60 ÷ RPM. La referencia es A4 = 440 Hz. Los cents indican la desviación. El voltaje cambia el tono de todos los anillos."],
  guide6:["默认音色为「电器嘶吼」。金属共鸣突出尖锐高频，电机杂音增加嗡鸣和破音。选择「光电原声」可听到原始脉冲音色。","預設音色為「電器嘶吼」。金屬共鳴突出尖銳高頻，馬達雜音增加嗡鳴和破音。選擇「光電原聲」可聽到原始脈衝音色。","初期音色は「電器の咆哮」です。金属共鳴で鋭い高音が際立ち、モーターノイズで唸りや歪みが増します。元のパルス音は「光電原音」で聴けます。","Electric roar is the default. Metallic resonance brings out sharp highs. Motor noise adds hum and breakup. Choose Dry optical signal to hear the original pulse.","El ajuste inicial es Rugido eléctrico. La resonancia metálica realza los agudos y el ruido del motor añade zumbido y distorsión. Elige Señal óptica limpia para escuchar el pulso original."],
  credit:["灵感源自 ELECTRONICOS FANTASTICOS! 与 ZUTOMAYO","靈感源自 ELECTRONICOS FANTASTICOS! 與 ZUTOMAYO","ELECTRONICOS FANTASTICOS! と ZUTOMAYO に着想を得て制作","Inspired by ELECTRONICOS FANTASTICOS! and ZUTOMAYO","Inspirado en ELECTRONICOS FANTASTICOS! y ZUTOMAYO"],
  draw:["导出扇叶图纸","匯出扇葉圖面","円盤図面の出力","Export disc drawing","Exportar plano del disco"],
  radius:["圆盘半径 (mm)","圓盤半徑 (mm)","円盤半径 (mm)","Disc radius (mm)","Radio del disco (mm)"],
  bore:["中心孔直径 (mm)","中心孔直徑 (mm)","中心穴径 (mm)","Bore diameter (mm)","Diámetro central (mm)"],
  mounts:["加开三个固定孔","加開三個固定孔","固定穴を3つ追加","Add 3 mounting holes","Añadir 3 orificios de fijación"],
  angle:["等距 120°","等距 120°","120° 間隔","120° apart","Cada 120°"],
  distance:["孔心距 (mm)","孔心距 (mm)","取付半径 (mm)","Mount radius (mm)","Radio de fijación (mm)"],
  diameter:["固定孔直径 (mm)","固定孔直徑 (mm)","固定穴径 (mm)","Hole diameter (mm)","Diámetro de orificio (mm)"],
  measure:["孔心距从圆盘中心量到每个固定孔的中心。","孔心距從圓盤中心量到每個固定孔的中心。","取付半径は円盤の中心から各固定穴の中心までの距離です。","Measure from the disc center to the center of each mounting hole.","Mide desde el centro del disco hasta el centro de cada orificio de fijación."],
  original:["使用原图尺寸","使用原圖尺寸","元の寸法を使用","Use original dimensions","Usar medidas originales"],
  cut:["1∶1 矢量轮廓，未补偿切缝。加工前请核对轴孔、最小间距和材料强度。","1∶1 向量輪廓，未補償切縫。加工前請核對軸孔、最小間距和材料強度。","原寸のベクター図です。切りしろ補正はありません。加工前に軸穴、最小間隔、材料強度を確認してください。","Full-scale vectors without kerf compensation. Check bore, minimum spacing and material strength before cutting.","Vectores a escala real sin compensar el ancho de corte. Comprueba el orificio central, la separación mínima y la resistencia del material."],
  download:["下载 {0}","下載 {0}","{0} を保存","Download {0}","Descargar {0}"],
  detail:["中心局部放大","中心局部放大","中心部拡大","Center detail","Detalle central"],
  summary:["外径 {0} mm · {1} 环 · {2} 透光孔","外徑 {0} mm · {1} 環 · {2} 透光孔","外径 {0} mm · {1} リング · 光穴 {2} 個","Ø {0} mm · {1} rings · {2} slots","Ø {0} mm · {1} anillos · {2} ranuras"],
  extra:["3 固定孔","3 固定孔","固定穴 3 個","3 mounting holes","3 fijaciones"],
  maxBore:["中心孔直径需小于 {0} mm。","中心孔直徑需小於 {0} mm。","中心穴径は {0} mm 未満にしてください。","Bore diameter must be below {0} mm.","El diámetro central debe ser menor que {0} mm."],
  badSize:["请检查圆盘和中心孔尺寸。","請檢查圓盤和中心孔尺寸。","円盤と中心穴の寸法を確認してください。","Check disc and bore dimensions.","Revisa las medidas del disco y del orificio central."],
  minimum:["固定孔尺寸至少为 0.01 mm。","固定孔尺寸至少為 0.01 mm。","固定穴の寸法は 0.01 mm 以上にしてください。","Mount dimensions must be at least 0.01 mm.","La medida mínima de fijación es 0.01 mm."],
  positive:["请填写正数孔心距和固定孔直径。","請填寫正數孔心距和固定孔直徑。","取付半径と穴径には正の値を入力してください。","Enter a positive mount radius and hole diameter.","Indica un radio y un diámetro positivos."],
  hub:["固定孔碰到中心孔，请增大孔心距或减小孔径。","固定孔碰到中心孔，請增大孔心距或減小孔徑。","中心穴に接触します。取付半径を広げるか穴径を小さくしてください。","Holes touch the bore. Increase the mount radius or reduce hole diameter.","Los orificios tocan el central. Aumenta el radio o reduce el diámetro."],
  overlap:["三个固定孔相互重叠，请减小孔径。","三個固定孔相互重疊，請減小孔徑。","固定穴が重なります。穴径を小さくしてください。","Mounting holes overlap. Reduce their diameter.","Los orificios de fijación se solapan. Reduce su diámetro."],
  slots:["固定孔进入透光区，请减小孔心距或孔径。","固定孔進入透光區，請減小孔心距或孔徑。","固定穴が光穴に干渉します。取付半径か穴径を小さくしてください。","Mounting holes enter the slots. Reduce their radius or diameter.","Los orificios invaden las ranuras. Reduce el radio o el diámetro."]
}
function t(key,...values){
  return strings[key][locale].replace(/\{(\d+)\}/g,(_,index)=>values[index])
}
function localize(code){
  locale=Math.max(0,languages.indexOf(code))
  document.documentElement.lang=languages[locale]
  document.title=t('title')+(locale<3?' · Electric Fan Harp':'')
  $('language').value=languages[locale]
  for(const el of document.querySelectorAll('[data-text]')){
    el.textContent=t(el.dataset.text,el.dataset.count||el.value?.toUpperCase())
  }
  for(const id of ['language','stage','templates','lighting','dial','resetAll','help','export']){
    const label=t(({language:'lang',lighting:'light'})[id]||id)
    $(id).setAttribute('aria-label',label)
    if(id!=='stage'&&id!=='templates')$(id).title=label
  }
  for(const el of document.querySelectorAll('.close'))el.setAttribute('aria-label',t('close'))
  $('lighting').querySelector('span').textContent=t(document.body.classList.contains('night')?'dark':'bright')
  $('target').placeholder='A4 / F#4 / Bb3 / 440 Hz'
  $('notice').textContent=''
  localTemplates()
  renderMode()
  renderModified()
  tuneOptions()
  if($('drawing').open)preview()
}
