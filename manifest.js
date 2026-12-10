/**
 * КОНТРАКТ НА АССЕТЫ.
 *
 * Код ищет картинки ровно по этим путям. Файла нет — работает заглушка.
 * Файл появился — встал сам. Ни строки кода менять не нужно.
 *
 * Полный список 63 ассетов и промпты к ним: PROMPTS.md
 * Требования: PNG, прозрачный или чистый белый фон, без текста, без тени на земле.
 */
window.RAZBORKA = {
  base: 'assets/',

  // машины: 1600x1200, 3/4 спереди слева
  car: (id) => `assets/cars/${id}.png`,

  // детали: 1024x1024, один объект по центру
  part: (slot) => `assets/parts/${slot}.png`,

  // ui: кнопки, плашки, иконки
  ui: (name) => `assets/ui/${name}.png`,

  // фоны экранов: catalog | project | garage | market | top
  bg: (name) => `assets/bg/bg-${name}.png`,

  // реестр для проверки полноты
  all: {
    bg: ['bg-catalog', 'bg-project', 'bg-garage', 'bg-market', 'bg-top', 'bg-delivery'],

    cars: ['2107', '2110', 'civic', 'e36', 'e46', 's14',
           'evo', 'mustang', 'supra', 'r34', 'm3e92', 'p911'],

    parts: ['kuzov', 'engine', 'gearbox', 'suspension',
            'wheels', 'interior', 'electrics', 'optics',
            'brakes', 'exhaust', 'radiator', 'steering'],

    ui: [
      'logo', 'coin',
      'btn-primary', 'btn-primary-pressed', 'btn-ghost', 'btn-disabled',
      'chip-idle', 'chip-active',
      'card-plate', 'panel-plate', 'sheet-plate', 'spec-plate',
      'slot-plate', 'slot-plate-done',
      'bar-track', 'bar-fill',
      'toast-plate', 'tabbar-plate',
      'tab-catalog', 'tab-catalog-on', 'tab-project', 'tab-project-on',
      'tab-garage', 'tab-garage-on', 'tab-market', 'tab-market-on',
      'tab-top', 'tab-top-on',
      'tab-delivery', 'tab-delivery-on',
      'badge-start', 'badge-mid', 'badge-dream', 'badge-gift',
      'icon-check', 'icon-lock', 'icon-arrow', 'icon-bolt',
      'icon-auction', 'icon-exchange', 'icon-watchlist', 'icon-reserved',
      'icon-scrap', 'icon-invite',
      'empty-auction', 'empty-exchange', 'empty-delivery',
      'empty-project', 'empty-box',
    ],
  },
};
