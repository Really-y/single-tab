# Single Tab

Eyni səhifəni ikinci tabda açmağa imkan verməyən Chrome genişlənməsi. Artıq açıq
olan ünvanı yeni tabda açanda yeni tab bağlanır və mövcud taba keçilir.

## Quraşdırma

1. `chrome://extensions` səhifəsini açın.
2. **Developer mode** rejimini aktiv edin.
3. **Load unpacked** düyməsini basıb bu qovluğu seçin.

## Qaydalar

- Azca fərqli ünvanlar eyni səhifə sayılır: `http`/`https`, `www.`, sondakı `/`,
  `#bölmə`, izləmə parametrləri (`utm_...`, `fbclid`, `gclid`) və parametrlərin
  sırası nəzərə alınmır.
- Digər parametrlər fərqləndirir: `watch?v=1` və `watch?v=2` ayrı səhifələrdir.
  `#/yol` və `#!yol` da ayrı səhifə sayılır.
- Bütün adi pəncərələr yoxlanılır; gizli (incognito) tablar ayrıca müqayisə olunur.
- Yalnız yeni açılan tab bağlanır. İşlədiyiniz tabda linklə artıq açıq olan
  səhifəyə keçsəniz, tab bağlanmır.
- Arxa fonda açılan təkrar tab (Ctrl+klik) sakitcə bağlanır, fokus dəyişmir.
- Boş tablar və popup pəncərələr (məsələn, giriş pəncərələri) toxunulmaz qalır.

## Köhnə tabların bağlanması

Bu ayar ilkin halda söndürülüdür. Genişlənmənin ikonunu basıb onu yandırın və
vaxtı seçin (dəqiqə, saat və ya gün): həmin vaxt ərzində baxılmayan tablar
avtomatik bağlanacaq.

- Aktiv, bərkidilmiş (pinned) və səs çıxaran tablar bağlanmır.
- Vaxt tabdan çıxdığınız andan sayılır, ayarı dəyişəndə isə yenidən başlayır.
- Kompüterin yuxu rejimində və ya brauzerin bağlı olduğu vaxt da sayılır.
- Bağlanan tabı Ctrl+Shift+T ilə qaytarmaq olar.
