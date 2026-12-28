# Портфолио Фархата Салахиева

Одностраничный сайт дизайнера рекламных креативов: 64 макета и 17 роликов.

**Живая версия:** https://farasala.github.io/fara_salla/

## Как устроен

Обычная статика без сборки и зависимостей, всё лежит в `public/`:

```
index.html    разметка, тексты и список работ
style.css     стили
main.js       поворот головы, печать слова, автозапуск роликов, просмотр работ
head-3d.js    3D-голова на WebGL (текстуры внутри файла)
img/          макеты, обложка для ссылок share.jpg, запасная картинка головы
video/        ролики mp4 и обложка к каждому
fonts/        Onest, вариативный
```

## Запуск

```bash
python3 -m http.server 8000 -d public
```

## Как добавить работу

Скопируйте в `public/index.html` любую кнопку `class="tile"` в нужном разделе и
поменяйте `data-title`, `data-tools`, картинку и подпись. У ролика ещё
`data-video`. Файлы положите в `img/` или `video/`.

## Деплой

При каждом пуше в `main` `.github/workflows/deploy.yml` выкладывает `public/`
на GitHub Pages. В **Settings → Pages → Source** должно стоять **GitHub Actions**.

## Контакты

Telegram [@fara_salla](https://t.me/fara_salla) · WhatsApp +7 776 226 57 26 ·
salahiev.farhat@gmail.com
