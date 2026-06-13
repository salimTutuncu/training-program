/* ============================================================
   DeFi Anabolik — Program & form-cue data
   (ported verbatim from the original single-file app)
   ============================================================ */

// YouTube id helper — supports "shorts/<id>" and plain ids
const YT_ID = id => id.startsWith('shorts/') ? id.slice(7) : id;
const YT_WATCH = id => id.startsWith('shorts/') ? 'https://youtube.com/' + id : 'https://youtu.be/' + id;
const YT_EMBED = id => 'https://www.youtube-nocookie.com/embed/' + YT_ID(id) + '?playsinline=1&rel=0&modestbranding=1';

// ---- Form ipuçları sözlüğü ----
const CUES = {
"Barbell Squat":{f:["Bar üst sırt (trapez) üzerinde otursun, boyunda değil.","Ayaklar omuz genişliği, parmak uçları hafif dışa.","Kalçayı geriye it, dizler parmak hizasında dışa doğru açılsın.","En az uyluk yere paralel olana kadar in; gövde dik, göğüs yukarı.","Topuklardan it, çekirdek (karın) gergin."],m:["Dizlerin içe çökmesi (valgus).","Topuğun yerden kalkması.","Belin alt kısmının yuvarlanması (butt wink) — derinliği kontrol et.","Öne doğru aşırı eğilme."],t:"Aşağı 2-3 sn kontrollü in, dipte durma, patlayıcı kalk. İnerken nefes al, kalkarken ver. Faz I'de 3-6 tekrar = ağır."},
"Box Squat":{f:["Arkana diz hizasında bir kutu/bench koy.","Kalçayı geriye iterek kutuya otur, tamamen gevşeme — gerginliği koru.","Kutuya değdikten sonra topuklardan patlayıcı kalk.","Kaval kemiği mümkün olduğunca dik kalsın."],m:["Kutuya 'çökmek' ve momentumla zıplamak.","Dizlerin içe kayması."],t:"Isınma/aktivasyon hareketi (1x10). Kontrollü otur, güçlü kalk."},
"Walking Lunge":{f:["Uzun bir adım at, arka dizi yere yaklaştır.","Ön diz parmak ucunu çok geçmesin, kaval dik.","Gövde dik, karın sıkı.","Ön topuktan iterek bir sonraki adıma geç."],m:["Çok kısa adım (diz öne çıkar).","Gövdenin öne düşmesi.","Dengesiz, sallanan adımlar."],t:"Kontrollü yürü, her adımda 1 sn dur. Dengeli git."},
"DB Rear Lunge":{f:["Dumbbell'lar yanda, geriye doğru adım at.","Arka dizi nazikçe yere yaklaştır, gövde dik.","Ön topuktan iterek başlangıca dön.","Geri adım dize binen yükü azaltır."],m:["Öne eğilmek.","Çok geniş yana açılan adım (denge bozulur)."],t:"12-15 tekrar pompa için. Tempolu, dengeli."},
"Barbell Deadlift":{f:["Bar kaval kemiğine değecek kadar yakın, ayak ortasının üzerinde.","Kalça dizden yüksek, sırt nötr (düz), göğüs yukarı.","Latları sık ('koltuk altında portakal').","Yeri ayaklarınla iterek kalk, bar bacağa sürtünerek yukarı.","Üstte kalçayı sık, geriye yaslanma."],m:["Belin yuvarlanması (en kritik hata — sakatlık riski).","Barın bacaktan uzaklaşması.","Kalçanın önce yukarı fırlaması (selam verir gibi).","Üstte aşırı geriye yaslanma."],t:"Her tekrardan önce gövdeyi gerip nefes al (Valsalva), kilitle, kalk. Faz I 3-6 tekrar ağır. Form bozulursa seti bitir."},
"Barbell Deadlift (touch and go)":{f:["Klasik deadlift formu; bar yere değince beklemeden tekrar kaldır.","Her tekrarda gerginliği koru ama belini yuvarlama.","Ritmi bozmadan ama kontrollü."],m:["Yere 'sektirip' momentumla kaldırmak.","Belin yorulunca yuvarlanması."],t:"12-15 tekrar pompa. Hafif kilo, sürekli gerginlik. Form düşerse dur."},
"Romanian Deadlift":{f:["Hafif diz bükük SABİT kalır; hareket kalçadan.","Kalçayı geriye it, bar bacağa sürtünerek iner.","Sırt nötr, hamstringde gerilme hissedene kadar in (genelde diz altı).","Kalçayı öne iterek doğrul, üstte sık."],m:["Dizleri çömelir gibi bükmek (bu squat olur).","Belin yuvarlanması.","Barın bacaktan uzaklaşması."],t:"İnişi 3 sn kontrollü yap, hamstring gerilmesini hisset. İnerken nefes al."},
"Barbell Hip Thrust":{f:["Üst sırt bench'e dayalı, bar kalça çukurunda (ped kullan).","Topuklardan it, kalçayı tam yukarı kaldır.","Üstte kalçayı maksimum sık, gövde-uyluk düz çizgi.","Çene içeride, kaburgayı aşağı tut (belini aşırı çukurlaştırma)."],m:["Belden hareket etmek (kalça yerine bel köprüsü).","Yarım açılım.","Çeneyi yukarı kaldırmak."],t:"Üstte 1-2 sn sıkışma duraklaması = pompa. 12-15 tekrar."},
"Barbell Bench Press":{f:["Kürek kemiklerini sıkıştırıp geriye-aşağı çek, göğsü kibar şişir.","Kavrama omuzdan biraz geniş, bilekler dik.","Bar göğse (meme altı) iner, dirsekler ~45-75°.","Ayaklar yere bas, kalça bench'te; barı yukarı it."],m:["Dirseklerin 90° açılması (omuz riski).","Kalçanın yukarı kalkması.","Barın boyna/yukarı inmesi.","Yarım tekrar."],t:"İnişi 2 sn kontrollü, göğüste değdir (sektirme), patlayıcı it. İnerken nefes al. Faz I ağır."},
"Incline Barbell Chest Press":{f:["Bench ~30°. Kürekleri geri-aşağı sıkıştır.","Bar üst göğse (köprücük altı) iner.","Dirsekler aşırı açılmasın.","Üstte göğsü sık, kilitlemeden tekrar in."],b:"Üst göğsü hedefler.",m:["Bench'i çok dik kurmak (omuz öne çıkar).","Barı yüze doğru indirmek."],t:"İniş kontrollü, üst göğüste gerilme hisset. 8-15 tekrar."},
"Flat Dumbbell Chest Press":{f:["Dumbbell'lar göğüs hizasında, avuçlar ileri.","Kürekleri sık, göğsü aç.","Aşağıda göğüste gerilme, yukarıda dumbbell'ları birbirine yaklaştır (değdirme).","Bilekler dik, dirsek ~45°."],m:["Çok derine indirip omuzu zorlamak.","Yukarıda dirsekleri kilitleyip dinlenmek."],t:"Geniş hareket açıklığı = daha çok kas. İnerken nefes al."},
"Close Grip Bench Press":{f:["Kavrama omuz genişliği (daha dar değil — bilek sağlığı).","Dirsekleri gövdeye yakın tut.","Bar alt göğse iner, triceps ile it.","Bilekler nötr."],b:"Triceps ağırlıklı göğüs basışı.",m:["Çok dar tutup bileği zorlamak.","Dirsekleri yana açmak (triceps devreden çıkar)."],t:"Dirsekleri içeride tut, triceps'i hisset."},
"Dumbbell Pullover":{f:["Sırtın üstü bench'e dik (ya da düz uzan), tek dumbbell iki elle baş üstünde.","Dirsekler hafif bükük SABİT, kolları baş arkasına indir.","Göğüs/lat gerilmesini hisset, sonra geri getir.","Kalçayı sabit tut."],m:["Dirsekleri bükerek triceps'e çevirmek.","Çok ağır kiloyla omuzu zorlamak."],t:"Esneme noktasında 1 sn dur. İnerken derin nefes al — kafes açılır."},
"Cable Chest Fly":{f:["Kabloları göğüs hizasından, hafif öne adım.","Dirsekler hafif bükük sabit; kolları kucaklar gibi öne getir.","Ortada göğsü sık, geri kontrollü aç.","Gövde hafif öne eğik, göğüs yukarı."],m:["Dirseği büküp basış yapmak.","Omuzları kulağa kaldırmak."],t:"Ortada 1 sn sıkış. Sürekli gerginlik = pompa."},
"Incline DB Fly":{f:["Bench ~30°, dumbbell'lar göğüs üstünde.","Dirsekler hafif bükük sabit, kollar yanlara açılır (kucaklama).","Göğüste gerilme hissedene kadar aç, sonra sık.","Kürekleri geride tut."],m:["Dirseği düz tutup omuza yük binmesi.","Çok derin açıp omuz eklemini zorlamak."],t:"Aşağıda kontrol, yukarıda sıkış. Pompa hareketi."},
"Dumbbell Row":{f:["Bir diz ve el bench'te, sırt yere paralel ve düz.","Dumbbell'ı kalçaya doğru çek, dirsek gövdeye yakın.","Üstte kürek kemiğini geri sık.","Aşağıda latın gerilmesini hisset."],m:["Gövdeyi çevirerek (rotasyon) momentum kullanmak.","Dirseği yana açmak.","Belin yuvarlanması."],t:"Üstte 1 sn sık, kontrollü indir. Çekerken nefes ver."},
"One Arm Dumbbell Row":{f:["Tek el-diz bench'te destekli, sırt düz.","Dumbbell'ı kalçaya doğru çek, lat ile.","Üstte sıkıştır, tam aşağıda gerilme.","Boyun nötr."],m:["Gövdeyi döndürmek.","Kol kasıyla (biceps) çekmek."],t:"Latı hisset, üstte sıkış. 12-15 tekrar pompa."},
"Barbell Row":{f:["Kalçadan öne eğil, gövde ~45° veya daha yatık, sırt düz.","Barı göbeğe/alt göğse çek, dirsek gövdeye yakın.","Üstte kürekleri sık.","Çekirdek gergin, bel nötr."],m:["Gövdeyi dikleştirip momentum vermek.","Belin yuvarlanması.","Barı çok yukarı (göğse) çekmek."],t:"Gövde açısını sabit tut. Üstte sık, kontrollü indir."},
"Seated Cable Row":{f:["Göğüs dik, hafif geriye yaslan (sabit kal).","Tutamağı göbeğe çek, dirsek gövdeye yakın.","Kürekleri geri sık, sonra kontrollü bırak — öne uzanırken lat gerilsin.","Belden öne-arkaya sallanma."],m:["Gövdeyi pompalayarak momentum.","Omuzları yukarı kaldırmak."],t:"Üstte 1 sn sık, öne tam uzan. Sürekli gerginlik."},
"Lat Pulldown":{f:["Barı omuzdan biraz geniş tut, göğüs yukarı.","Barı üst göğse çek, dirsekleri aşağı-geri sür.","Kürekleri aşağı sık, latı hisset.","Hafif geriye yaslan ama sabit kal."],m:["Barı boynun arkasına çekmek.","Aşırı geriye yaslanıp row'a çevirmek.","Biceps ile çekmek."],t:"Aşağıda 1 sn sık, yukarıda lat gerilsin (omuz kulağa gitmesin)."},
"Weighted Pull-Up":{f:["Kemer/dumbbell ile ek ağırlık. Avuçlar ileri, omuzdan geniş.","Ölü asılıdan başla, kürekleri aşağı çekerek başla.","Çene barı geçene kadar çek, göğsü bara yaklaştır.","Kontrollü in, tam uzan."],m:["Yarım tekrar (çene barı geçmiyor).","Sallanarak momentum (kipping).","Omuzları kulağa bırakıp asılı kalmak."],t:"Faz I 3-6 tekrar = ek ağırlık ağır. Çekerken nefes ver."},
"Bodyweight Chin-Up":{f:["Avuçlar sana dönük (supinasyon), omuz genişliği.","Ölü asılıdan kürekleri çek, çeneyi barın üstüne.","Biceps + lat birlikte.","Kontrollü in."],m:["Yarım tekrar.","Sallanmak."],t:"Tam hareket açıklığı. Zorlanırsan negatife (iniş) odaklan."},
"Chin-Up":{f:["Avuçlar sana dönük, çeneyi barın üstüne çek.","Kürekleri aşağı sık, kontrollü in.","Tam asılıdan tam yukarı."],m:["Yarım tekrar, sallanma."],t:"12-15 tekrar pompa için gerekiyorsa lastik bant desteği kullan."},
"Face Pull":{f:["Kabloyu yüz hizasına ayarla, halat tutamağı kullan.","Dirsekleri yüksek tut, eller kulak hizasına ('çift biceps poz').","Kürekleri ve arka omuzu sık.","Hafif geriye yaslanma, gövde sabit."],m:["Çok ağır kiloyla gövdeyi geriye atmak.","Dirsekleri aşağı düşürmek (lat'a kayar)."],t:"Üstte 1-2 sn sık. Omuz sağlığı hareketi — kontrol önemli."},
"Cable Y Fly":{f:["Çapraz kabloları aşağıdan tut, kolları yukarı-dışa 'Y' çiz.","Dirsekler hafif bükük sabit.","Arka/orta omuz ve trapez alt liflerini sık.","Gövde dik."],m:["Momentumla savurmak.","Omuzları kulağa kaldırmak."],t:"Tepe noktada sıkış. Hafif kilo, kontrol."},
"DB Rear Delt Fly":{f:["Kalçadan öne eğil, gövde yere paralele yakın, sırt düz.","Dumbbell'ları yanlara aç, dirsek hafif bükük.","Arka omuzu sık, kürekleri çok kıstırma (omuz izole).","Başparmaklar hafif aşağı."],m:["Çok ağır kiloyla trapez/sırt devreye girmesi.","Kolları geriye 'row' gibi çekmek.","Gövdeyi dikleştirmek."],t:"Hafif kilo, tepe noktada sık. Arka omuzu hisset."},
"Cable Rear Delt Fly":{f:["Çapraz kabloları karşı elle tut, kolları yanlara aç.","Dirsek hafif bükük sabit, arka omuzla aç.","Sürekli gerginlik (kablonun avantajı).","Gövde sabit."],m:["Gövdeyi döndürmek.","Çok ağır seçip sırtla çekmek."],t:"Yavaş aç, tepe noktada 1 sn. Pompa."},
"One Arm Cable Rear Delt Fly":{f:["Tek kol, karşı taraftaki alt/orta kabloyu tut.","Kolu çapraz konumdan dışa-geriye aç.","Arka omuzu izole et, gövde sabit.","Dirsek hafif sabit bükük."],m:["Gövde rotasyonu ile hile.","Biceps/sırt devreye sokmak."],t:"İzolasyon hareketi — hafif kilo, his odaklı."},
"DB Lateral Raise":{f:["Dumbbell'lar yanda, hafif öne eğil, dirsek çok hafif bükük.","Kolları yanlara omuz hizasına kaldır ('su dökme' — serçe parmak hafif yukarı).","Omuz kasıyla kaldır, trapezle değil.","Kontrollü indir."],m:["Momentumla savurmak (gövde sallanır).","Omuz hizasını geçip trapeze yük binmesi.","Çok ağır kilo."],t:"Yukarıda 1 sn, 3 sn'de indir. Yan omuz pompa hareketi — hafif kilo."},
"Cable Upright Row":{f:["Kabloyu/barı önden tut, omuz genişliği.","Dirsekleri yukarı-dışa sürerek göğüs hizasına çek.","Eller dirsekten aşağıda kalsın.","Gövde dik."],m:["Bara çok dar tutup bileği bükmek.","Çok yukarı (boyna) çekmek — sıkışma riski."],t:"Dirsek lider, göğüs hizasında dur. Orta/yan omuz + trapez."},
"Dumbbell Shrug":{f:["Dumbbell'lar yanda, kolları düz tut.","Omuzları düz yukarı (kulağa) kaldır, geriye sık.","Tepede 1 sn sıkış, kontrollü indir.","Boynu öne uzatma."],m:["Omuzları yuvarlamak (gerek yok, hatta riskli).","Kolları büküp biceps katmak."],t:"Tepede sıkıştırma kritik. Trapez üst."},
"Barbell Shrug":{f:["Barı önden omuz genişliği tut.","Omuzları düz yukarı kaldır, tepede sık.","Kollar düz, sadece omuz hareketi.","Bel nötr."],m:["Omuz yuvarlama.","Dizden zıplayarak momentum."],t:"Tepede 1-2 sn sıkış. Kontrollü indir."},
"Dumbbell Overhead Press":{f:["Otur ya da ayakta, dumbbell'lar omuz hizasında.","Çekirdek ve kalça sıkı, kaburgayı aşağı tut.","Dumbbell'ları baş üstünde dik it, hafif birbirine yaklaştır.","Kilitlemeden kontrollü indir."],m:["Beli aşırı çukurlaştırmak (lumbar yük).","Yarım tekrar.","Dirsekleri çok geriye kaçırmak."],t:"İterken nefes ver. Karın sıkı = bel korunur."},
"Barbell Overhead Press":{f:["Bar üst göğüs/köprücükte, kavrama omuzdan biraz geniş.","Çekirdek+kalça çok sıkı, kaburga aşağı.","Barı baş üstüne dik it; baş hafif geri sonra bar geçince ileri.","Üstte trapezi yukarı sık, kollar kilit."],m:["Beli yay gibi büküp göğüs basışına çevirmek.","Barı yüzden uzağa, öne itmek.","Kalçayı öne savurma (push press)."],t:"Faz I 3-6 tekrar ağır. Gövdeyi gerip kilitle. Sıkı dur."},
"Arnold Press":{f:["Dumbbell'lar avuç sana dönük, omuz önünde başla.","İterken bilekleri çevir (avuç öne döner) ve baş üstüne çık.","İnerken ters çevir.","Çekirdek sıkı."],m:["Beli çukurlaştırmak.","Çok hızlı/savurarak çevirmek."],t:"Çevirme akıcı olsun. Omuz tüm açıdan çalışır. Pompa."},
"Barbell Behind Neck OHP":{f:["DİKKAT: omuz mobilitesi gerektirir. Bar ense arkasından kontrollü.","Kavrama geniş, dirsek bar altında.","Sadece kulak/ense hizasına indir, daha aşağı zorlama.","Gövde dik, çekirdek sıkı."],m:["Çok aşağı indirmek (omuz riski).","Boynu öne eğmek.","Ağır kiloyla form bozmak."],t:"Mobiliten kısıtlıysa öne preslere geç. Hafif kilo, kontrol."},
"Barbell Biceps Curl":{f:["Bar omuz genişliği, avuçlar yukarı.","Dirsekler gövde yanında SABİT, sadece önkol döner.","Yukarı sık, kontrollü indir, altta tam aç.","Gövde dik."],m:["Beli sallayıp momentum (swing).","Dirsekleri öne savurmak.","Yarım tekrar."],t:"Tepede 1 sn sık, 2-3 sn'de indir. Dirsek sabit = izolasyon."},
"Barbell Curl":{f:["Avuçlar yukarı, dirsek sabit gövde yanında.","Önkolu kaldır, biceps'i sık.","Kontrollü indir, tam aç."],m:["Gövde sallama.","Dirsek öne kaçması."],t:"Tempolu, momentum yok. Tepede sıkış."},
"Barbell Reverse Curl":{f:["Avuçlar AŞAĞI (pronasyon) bakar, omuz genişliği.","Dirsek sabit, barı kaldır.","Önkol (brachioradialis) ve ön kol üstü çalışır.","Bilek nötr ve sabit."],m:["Bileği yukarı kırmak.","Momentum kullanmak."],t:"Daha hafif kilo gerekir (zayıf açı). Kontrol."},
"Dumbbell Hammer Curl":{f:["Avuçlar birbirine dönük (nötr), çekiç tutuşu.","Dirsek sabit, dumbbell'ı kaldır.","Brachialis ve önkol çalışır.","Kontrollü indir."],m:["Gövde sallama.","Dirsek öne kaçması."],t:"Tempolu. Tek tek ya da birlikte yapabilirsin."},
"Cable Hammer Curl":{f:["Halat tutamak, avuçlar nötr (çekiç).","Dirsek sabit, halatı yukarı çek, tepede ayır.","Sürekli gerginlik (kablo).","Kontrollü indir."],m:["Gövdeyle çekmek.","Dirsek hareketi."],t:"Tepede sıkış. Superset'te hızlı geçiş — pompa."},
"Seated Hammer Curl":{f:["Otur, dumbbell'lar nötr tutuş.","Sırt destekli olduğu için momentum minimum.","Dirsek sabit, kaldır, sık.","Kontrollü indir."],m:["Sırtı bench'ten kaldırıp sallamak."],t:"Oturmak hile yapmayı zorlaştırır — temiz tekrar."},
"Dumbbell Incline Curl":{f:["Eğimli bench'e (~45-60°) yaslan, kollar serbest sarksın.","Bu pozisyon biceps'i tam gerer — başlangıç avantajı.","Dirsek sabit, kaldır, tepede sık.","Tam aşağı indir (gerilme)."],m:["Dirsekleri öne getirmek (gerilmeyi kaybeder).","Yarım indirmek."],t:"Aşağıda biceps gerilmesi bu hareketin sırrı. Yavaş indir."},
"Barbell Preacher Curl":{f:["Üst kol preacher ped'e tam yaslı.","Barı kaldır, tepede sık, kontrollü indir.","Altta tam açma ama dirseği kilitleyip dinlenme.","Bilek nötr."],b:"Biceps'i izole eder (hile yapamazsın).",m:["Altta hızlı bırakıp sektirmek (dirsek riski).","Kalkıp ped'den uzaklaşmak."],t:"İnişi çok kontrollü yap — gerilme noktası hassas."},
"Physio Ball Curl":{f:["Pilates topuna yaslanıp dumbbell curl (denge + stabilite).","Dirsek sabit, gövdeyi topla dengele.","Curl'ü temiz yap, sallanma."],m:["Topla zıplayarak momentum.","Denge için form bozma."],t:"Stabilite + biceps. Kontrollü, hafif kilo."},
"Cable Tricep Pressdown":{f:["Halat/bar üstten, dirsekler gövde yanında SABİT.","Önkolu aşağı it, altta halatı ayırıp triceps'i sık.","Yukarı kontrollü bırak (dirsek 90°'yi geçmesin).","Gövde dik, hafif öne."],m:["Dirseklerin yana/öne açılması.","Gövdeyle bastırmak (momentum).","Omuzları öne yuvarlamak."],t:"Altta 1 sn sıkış. Dirsek sabit = triceps izole."},
"Cable Hammer Pressdown":{f:["Halat tutamak nötr, dirsek sabit gövde yanında.","Aşağı it, altta halatı dışa ayır.","Triceps'i sık, kontrollü bırak."],m:["Dirsek kaçması.","Gövde hilesi."],t:"Superset'te hızlı geçiş. Pompa, hafif kilo."},
"Barbell Skull Crusher":{f:["Sırtüstü uzan, bar/EZ bar alın üstünde.","Üst kol DİK ve SABİT, sadece dirsek bükülür.","Barı alına/baş arkasına indir, triceps'le doğrult.","Dirsekleri içeride tut."],m:["Üst kolu öne-arkaya savurmak.","Dirsekleri yana açmak.","Kontrolsüz indirip alını riske atmak."],t:"İniş yavaş ve kontrollü. Dirsek sabit. İnerken nefes al."},
"DB Overhead Triceps Extension":{f:["Tek/çift dumbbell baş üstünde, üst kol dik sabit.","Dirsekten bükerek ağırlığı baş arkasına indir.","Triceps uzun başını gerer.","Triceps'le yukarı doğrult, kilitleme."],m:["Dirsekleri yana açmak.","Beli çukurlaştırmak.","Üst kolu öne savurmak."],t:"Aşağıda gerilme hisset (1 sn). Çekirdek sıkı = bel korunur."},
"DB Overhead Tricep Extension":{f:["Baş üstünde dumbbell, üst kol dik sabit.","Dirsek bükerek arkaya indir, gerilmeyi hisset.","Yukarı doğrult, sık."],m:["Dirsek açılması.","Bel çukuru."],t:"Superset pompa. Hafif kilo, his."},
"Dumbbell Kickback":{f:["Öne eğil, üst kol gövdeye paralel SABİT.","Dirseği açarak dumbbell'ı geriye-yukarı doğrult.","Tepede triceps'i sık, kontrollü geri.","Gövde sabit, sırt düz."],m:["Üst kolu aşağı düşürmek.","Momentumla savurmak.","Gövde rotasyonu."],t:"Tepede 1 sn sıkış. İzolasyon — hafif kilo, his odaklı."},
"Weighted Dips":{f:["Kemerle ek ağırlık. Paralel bar, kollar düz başla.","Göğse çalışmak için hafif öne eğil; triceps için dik kal.","Dirsekler ~45°, kontrollü in (omuz göğüs hizasına).","Patlayıcı it, üstte kilit."],m:["Çok derine inip omuzu zorlamak.","Aşırı sallanmak.","Omuzları kulağa bırakmak."],t:"Faz I 3-6 ek ağırlık ağır. Kontrollü iniş, güçlü çıkış."},
"Dips":{f:["Paralel bar, kollar düz başla.","Hafif öne eğil (göğüs) ya da dik (triceps).","Dirsek ~45°, kontrollü in.","Üste güçlü it."],m:["Aşırı derin iniş.","Sallanma."],t:"12-15 tekrar pompa. Gerekirse vücut ağırlığı yeter."},
"Bench Dips":{f:["Eller arkadaki bench kenarında, ayaklar önde.","Kalçayı bench önünde aşağı indir, dirsek geriye bükülür.","Triceps'le yukarı it.","Sırtı bench'e yakın tut."],m:["Omuzları aşırı zorlayan çok derin iniş.","Yarım tekrar."],t:"Zorlaşırsa ayakları yaklaştır. Pompa hareketi."},
"Farmer's Carry":{f:["Ağır dumbbell/kettlebell'ları yanda tut.","Göğüs yukarı, omuzlar geride, karın sıkı.","Kontrollü, dik adımlarla yürü.","Nefes düzenli, gövde sallanmasın."],m:["Öne kamburlaşmak.","Omuzların öne düşmesi.","Aceleci, sallanan yürüyüş."],t:"Mesafe/adım bazlı (20 adım). Kavrama + gövde + trapez. Sıkı dur."},
"Overhead DB Carry":{f:["Dumbbell'ı/ları baş üstünde kilitli tut, kol dik.","Çekirdek+kalça sıkı, kaburga aşağı.","Kontrollü adımlarla yürü, kol sabit yukarıda.","Omuz stabilizasyonu kritik."],m:["Beli çukurlaştırmak.","Kolun öne-arkaya sallanması.","Omuzu kilide getirememek."],t:"Omuz stabilite + çekirdek. Hafif başla, dik yürü."},
"Plank":{f:["Dirsekler omuz altında, gövde düz çizgi (baş-kalça-topuk).","Karnı içe çek, kalçayı sık, kaburgayı aşağı.","Kalça ne çökmeli ne havaya kalkmalı.","Düzenli nefes al."],m:["Kalçanın çökmesi (bel sarkar).","Kalçanın havaya kalkması.","Nefes tutmak."],t:"Süre bazlı. Kaliteyi koru — form bozulunca dur."},
"Hanging Leg Raise":{f:["Bara asıl, omuzları aktif (kürekler aşağı).","Bacakları düz/bükük yukarı kaldır, kalçayı hafif yuvarla.","Karın kasıyla kaldır, sallanma.","Kontrollü indir."],m:["Salınım momentumu ile savurmak.","Sadece kalça fleksörü kullanmak (karnı katmamak).","Kontrolsüz iniş."],t:"Tepede karnı sık. Zorsa dizleri bük. Yavaş indir."},
"Lying Leg Raise":{f:["Sırtüstü uzan, eller kalça altında/yanında.","Bel yere yapışık, bacakları yukarı kaldır.","Karın kasıyla kontrol et.","İndirirken bel yerden kalkmasın."],m:["Belin yerden kalkması (bel riski).","Momentum."],t:"Beli sabit tut. İndirirken yavaş."},
"Weighted Decline Crunch":{f:["Decline bench, ayaklar sabit, plaka/dumbbell göğüste.","Karnı kasarak üst sırtı kaldır (tam doğrulma değil).","Belin alt kısmı bench'te kalsın.","Kontrollü in."],m:["Boyundan çekmek.","Kalça fleksörüyle tam doğrulmak.","Momentum."],t:"Tepede 1 sn sık. Karnı hisset, boynu değil."},
"Bodyweight Decline Crunch":{f:["Decline bench, eller göğüste/şakakta.","Karın kasıyla üst gövdeyi kıvır.","Bel bench'te, kontrollü in.","Boynu zorlama."],m:["Boyundan çekme.","Tam sit-up'a çevirme."],t:"Karın kasılmasına odaklan. Yavaş tempo."},
"Decline Crunch":{f:["Decline bench, karın crunch'ı.","Üst sırtı kıvırarak kaldır, bel sabit.","Kontrollü in, boynu zorlama."],m:["Boyun çekme, momentum."],t:"20-30 tekrar pompa. Karnı sık."},
"Cable Crunch":{f:["Yüksek kabloda diz çök, halatı baş/boyun yanında tut.","Karnı kasarak gövdeyi öne-aşağı kıvır (dirsek dize doğru).","Kalça sabit, hareket sadece omurgada.","Kontrollü geri aç."],m:["Kalçadan öne eğilmek (karın devreden çıkar).","Kollarla aşağı çekmek.","Belden hareket."],t:"Aşağıda karnı sık (1 sn). Sırt yuvarlanması karın hareketi, belden değil."},
"Standing Calf Raise":{f:["Ayak ucu platformda, topuk serbest.","Topukları maksimum yukarı it, baldırı sık.","Tepede 1 sn dur, sonra topuğu tam aşağı indir (gerilme).","Diz hafif sabit, sallanma."],m:["Yarım hareket (tam gerilme/sıkışma yok).","Zıplayarak momentum.","Dizleri büküp kullanmak."],t:"Tam açıklık: en altta ger, en üstte sık. Yavaş tempo."},
"Seated Calf Raise":{f:["Oturarak, diz 90° bükük, ağırlık diz üstünde.","Topukları yukarı it, baldırı sık (soleus hedefi).","Tepede dur, tam aşağı indir.","Kontrollü tempo."],m:["Yarım hareket.","Hızlı sektirmek."],t:"Oturmak soleus'u hedefler. Tam gerilme + sıkışma."},
"Bodyweight Calf Raise":{f:["Ayak ucu basamak/platformda, topuk serbest.","Topukları maksimum kaldır, sık.","Tam aşağı indir (gerilme).","Denge için duvara dokun."],m:["Yarım hareket.","Hızlı zıplama."],t:"Yüksek tekrar (20-40). Yavaş, tam açıklık."}
};

// ---- Program yapısı ----
const PROGRAM = {
"haz":{name:"Hazırlık", week:"Hafta 1-3", motto:"Temel At", weeks:[1,3], rest:90,
  goal:"Genel kas ve güç kapasitesini artırıp Faz I'e hazırlık; dayanıklılığı artırmak.",
  expect:"Hareketleri düzgün formla yapmaya başlayıp eklem stabilite ve kontrolünü geliştireceksin.",
  freq:"Haftada 2 gün (en az 2-3 gün dinlenme)", restText:"Setler arası 90 saniye",
  days:[{n:"Tek Gün", ex:[
    ["Barbell Squat","2 x 12-15","HxMN5AM-rQo"],
    ["Walking Lunge","1 x 16-20","RUgv-Zx1Tvc"],
    ["Barbell Deadlift","1 x 8-12","VwTkeXVmrRE"],
    ["Barbell Bench Press","2 x 12-15","zQmEgS_JMjc"],
    ["Dumbbell Row","2 x 12-15","enclAaqdtpA"],
    ["Dumbbell Shrug","1 x 12-15","amnUxXUujXA"],
    ["Dumbbell Overhead Press","2 x 12-15","u8qmEDsPKHo"],
    ["DB Rear Delt Fly","1 x 12-15","kWxAW3gG9mY"],
    ["Barbell Biceps Curl","2 x 12-15","7U7sSWSqpJI"],
    ["Cable Tricep Pressdown","2 x 12-15","2AHxhEt4Vtk"],
    ["Plank","2 x 30-60 sn","tLATWpOaODA"],
    ["Bodyweight Calf Raise","2 x 20-40","3DFqV3rgngY"]
  ]}]},
"f1":{name:"Faz I", week:"Hafta 4-6", motto:"Kuvvetlen", weeks:[4,6], rest:150,
  goal:"Maksimum güç ve kuvveti artırmak.",
  expect:"Hızlı kuvvet artışı. Kaslar hiç olmadığı kadar sertleşecek, daha sıkı hissedeceksin.",
  freq:"Haftada 2-3 gün (en az 2 gün dinlenme)", restText:"Setler arası 2-3 dk · ağır (3-6 tekrar)",
  days:[
   {n:"1. Gün", ex:[
    ["Box Squat","1 x 10","A7GN0tUyk_0"],
    ["Barbell Squat","3 x 3-6","HxMN5AM-rQo"],
    ["Barbell Bench Press","3 x 3-6","zQmEgS_JMjc"],
    ["Weighted Pull-Up","2 x 3-6","f68zUQNO7-Q"],
    ["Farmer's Carry","2 x 20 adım","ruHYpaL2kWc"],
    ["Barbell Curl","2 x 6-8","7U7sSWSqpJI"],
    ["Barbell Skull Crusher","2 x 6-8","JEbRuDVZqQo"],
    ["Weighted Decline Crunch","3 x 8-12","RvHfQ_2yatU"],
    ["Standing Calf Raise","2 x 12-20","OssO3enbG-o"]
   ]},
   {n:"2. Gün", ex:[
    ["Romanian Deadlift","1 x 10","exuyNVjjbvE"],
    ["Barbell Deadlift","3 x 3-6","VwTkeXVmrRE"],
    ["Barbell Overhead Press","3 x 3-6","n6f4pC2ykig"],
    ["Face Pull","2 x 8-10","xawcPEo5Z9s"],
    ["Dumbbell Shrug","2 x 6-8","amnUxXUujXA"],
    ["Dumbbell Hammer Curl","2 x 6-8","-m46-gIg-j4"],
    ["DB Overhead Triceps Extension","2 x 6-8","8gAcUHDPt8E"],
    ["Hanging Leg Raise","3 x 12-20","t4o4Hn_Xl50"],
    ["Seated Calf Raise","2 x 12-20","vsWJo7YDGAE"]
   ]}
  ]},
"f2":{name:"Faz II", week:"Hafta 7-9", motto:"Kası Hisset", weeks:[7,9], rest:60,
  goal:"Hedeflenen kas liflerinin aktive olduğunu hissetmek.",
  expect:"Kaslar dolgunlaşıp vücut hatları belirginleşmeye başlayacak.",
  freq:"Haftada 2-3 gün (en az 2 gün dinlenme)", restText:"Setler arası 1 dk · 8-12 tekrar",
  days:[
   {n:"1. Gün", ex:[
    ["Barbell Squat","3 x 8-12","HxMN5AM-rQo"],
    ["Incline Barbell Chest Press","3 x 8-12","IUf8nwV_og8"],
    ["Barbell Row","3 x 8-12","Uie_4PdGbXk"],
    ["Overhead DB Carry","2 x 30 adım","pu9J40r6H1U"],
    ["One Arm Cable Rear Delt Fly","2 x 8-12","shorts/dRLyLteiBIU"],
    ["DB Lateral Raise","2 x 8-12","NPT16hoxHbM"],
    ["Dumbbell Incline Curl","2 x 8-12","0Y49Mpm2h3M"],
    ["Weighted Dips","2 x 8-12","FnMAAcM1Elk"],
    ["Seated Calf Raise","2 x 8-12","vsWJo7YDGAE"],
    ["Cable Crunch","3 x 8-20","-4UHVVntge8"]
   ]},
   {n:"2. Gün", ex:[
    ["Barbell Deadlift","3 x 4-8","VwTkeXVmrRE"],
    ["Physio Ball Curl","1 x 8-12","W5zx98-OTT8"],
    ["Barbell Shrug","2 x 8-12","sVy1nG-nyBw"],
    ["Flat Dumbbell Chest Press","3 x 8-12","4tRlrqd33S8"],
    ["Dumbbell Pullover","1 x 8-12","okWZc5sr7DQ"],
    ["Bodyweight Chin-Up","2 x 6-12","H0eXwm6HcPg"],
    ["Dumbbell Overhead Press","3 x 8-12","u8qmEDsPKHo"],
    ["Barbell Preacher Curl","2 x 8-12","RwNACoTopN8"],
    ["Close Grip Bench Press","2 x 8-12","2lbXOc90mfk"],
    ["Standing Calf Raise","2 x 8-12","OssO3enbG-o"],
    ["Bodyweight Decline Crunch","3 x 20-30","RvHfQ_2yatU"]
   ]}
  ]},
"f3":{name:"Faz III", week:"Hafta 10-12", motto:"Kasa Kan Pompala", weeks:[10,12], rest:40,
  goal:"Kasa maksimum kan pompalayarak kuvvet; kas-zihin bağlantısı.",
  expect:"Kas-zihin bağlantısı gelişecek, antrenmandaki pump hissi artacak.",
  freq:"Haftada 2-3 gün (en az 2 gün dinlenme)", restText:"Setler arası 30-45 sn · 12-15 tekrar · SUPERSET'ler",
  days:[
   {n:"1. Gün", ex:[
    ["Barbell Squat","3 x 12-15","HxMN5AM-rQo"],
    ["Barbell Hip Thrust","1 x 12-15","qFbprV-Akwg"],
    ["Incline Barbell Chest Press","2 x 12-15","IUf8nwV_og8"],
    ["Cable Chest Fly","2 x 12-15","shorts/UOB7OPnmpE8"],
    ["One Arm Dumbbell Row","2 x 12-15","shorts/beSb9jWy_UQ"],
    ["Dumbbell Pullover","2 x 12-15","okWZc5sr7DQ"],
    ["Cable Upright Row","2 x 12-15","shorts/_w9RU8ma-bI"],
    ["Cable Rear Delt Fly","2 x 12-15","shorts/ThA7I-6vB3w"],
    ["SS-A: Dumbbell Incline Curl","2 x 12-15","0Y49Mpm2h3M"],
    ["SS-B: DB Overhead Tricep Extension","2 x 12-15","8gAcUHDPt8E"],
    ["SS-A: Cable Hammer Curl","2 x 12-15","shorts/IsLgUAyNQuw"],
    ["SS-B: Cable Hammer Pressdown","2 x 12-15","shorts/xxEU9x5hfjk"],
    ["SS-A: Seated Calf Raise","2 x 12-15","vsWJo7YDGAE"],
    ["SS-B: Hanging Leg Raise","2 x 12-15","t4o4Hn_Xl50"]
   ]},
   {n:"2. Gün", ex:[
    ["Barbell Deadlift (touch and go)","3 x 12-15","shorts/e8e03qt_ErM"],
    ["DB Rear Lunge","2 x 12-15","shorts/yK97_x5jM9I"],
    ["Chin-Up","2 x 12-15","H0eXwm6HcPg"],
    ["Flat Dumbbell Chest Press","2 x 12-15","4tRlrqd33S8"],
    ["Incline DB Fly","2 x 12-15","shorts/YNGd-zo0fD0"],
    ["Arnold Press","2 x 12-15","shorts/dCYfJ_8yJUw"],
    ["DB Lateral Raise","2 x 12-15","NPT16hoxHbM"],
    ["SS-A: Barbell Curl","2 x 12-15","7U7sSWSqpJI"],
    ["SS-B: Bench Dips","2 x 12-15","shorts/x3xCCEsD0ko"],
    ["SS-A: Barbell Reverse Curl","2 x 12-15","shorts/0nMqaAM1oiE"],
    ["SS-B: Barbell Skull Crusher","2 x 12-15","JEbRuDVZqQo"],
    ["SS-A: Seated Calf Raise","2 x 12-15","vsWJo7YDGAE"],
    ["SS-B: Decline Crunch","2 x 20-30","RvHfQ_2yatU"]
   ]},
   {n:"3. Gün", ex:[
    ["Romanian Deadlift","3 x 12-15","exuyNVjjbvE"],
    ["Seated Cable Row","2 x 12-15","shorts/5452VCCQFwY"],
    ["Lat Pulldown","2 x 12-15","shorts/9mkwF3RzaNM"],
    ["Cable Y Fly","2 x 12-15","shorts/eHFaQ4mQ8gI"],
    ["Incline Barbell Chest Press","2 x 12-15","IUf8nwV_og8"],
    ["Barbell Behind Neck OHP","2 x 12-15","shorts/XDBDepMQ6UE"],
    ["DB Rear Delt Fly","2 x 12-15","kWxAW3gG9mY"],
    ["SS-A: Seated Hammer Curl","2 x 12-15","shorts/QqQxKOp9Hkc"],
    ["SS-B: Dumbbell Kickback","2 x 12-15","shorts/KuW0R_y6DkI"],
    ["SS-A: Barbell Preacher Curl","2 x 12-15","RwNACoTopN8"],
    ["SS-B: Dips","2 x 12-15","FnMAAcM1Elk"],
    ["SS-A: Standing Calf Raise","2 x 12-15","OssO3enbG-o"],
    ["SS-B: Cable Crunch","2 x 12-15","-4UHVVntge8"]
   ]}
  ]}
};

const PHASE_KEYS = Object.keys(PROGRAM);

// ---- helpers shared across the app ----
function cleanName(n){ return n.replace(/^SS-[AB]:\s*/,'').trim(); }
function ssTagOf(n){ const m = n.match(/^SS-([AB])/); return m ? m[1] : null; }
function setCount(reps){ const m = reps.match(/^(\d+)\s*x/); return m ? parseInt(m[1]) : 1; }
// is this a "time / steps / distance" style exercise (no kg)?
function isMetric(reps){ return /sn|adım|dk/i.test(reps); }
