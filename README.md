# Single Tab

Eyni səhifəni ikinci tabda açmağa imkan verməyən Chrome genişlənməsi. Artıq açıq
olan ünvanı yeni tabda açanda yeni tab bağlanır və mövcud taba keçilir.

## Quraşdırma

1. `chrome://extensions` səhifəsini açın.
2. **Developer mode** rejimini aktiv edin.
3. **Load unpacked** düyməsini basıb bu qovluğu seçin.

## Qaydalar

- Ünvan tam eyni olmalıdır: `?a=1` və `?a=2`, `#x` və `#y` fərqli səhifə sayılır.
- Bütün adi pəncərələr yoxlanılır; gizli (incognito) tablar ayrıca müqayisə olunur.
- Yalnız yeni açılan tab bağlanır. İşlədiyiniz tabda linklə artıq açıq olan
  səhifəyə keçsəniz, tab bağlanmır.
- Arxa fonda açılan təkrar tab (Ctrl+klik) sakitcə bağlanır, fokus dəyişmir.
- Boş tablar və popup pəncərələr (məsələn, giriş pəncərələri) toxunulmaz qalır.
