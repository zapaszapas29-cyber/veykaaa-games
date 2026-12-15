// ============================================================
//  НАСТРОЙКИ — всё, что нужно менять, находится в этом файле
// ============================================================

window.APP_CONFIG = {
  // Имя/ник, которое показывается в шторке слева
  author: "Мои игры",
  tagline: "Делаю игры в Roblox и снимаю про это шортсы. Заходи, играй и пиши идеи в комментарии!",

  // Ссылки в левой шторке. Пустая строка "" = пункт не показывается
  links: {
    funpay:  "https://funpay.com/users/4842932/",
    tiktok:  "https://www.tiktok.com/@neutron_21",
    youtube: "https://www.youtube.com/@VEYKAAA",
    ggsell:  "",   // добавить позже, например: "https://ggsel.net/sellers/123456"
  },

  // Список игр. Порядок = порядок карточек на главной.
  // status: "available" (● Доступна) | "soon" (● Скоро) | "update" (● Обновление)
  // url: ссылка на игру в Roblox. Пустая строка = кнопка покажет «ссылка скоро появится»
  games: [
    {
      id: "pickle",
      title: "99 Nights on a Pickle Farm",
      tags: ["Roblox", "Симулятор", "Мультиплеер"],
      genre: "sim",
      status: "available",
      cover: "img/pickle-farm.webp",
      focus: "50% 35%",
      accent: "#9BE22A",
      accent2: "#C46BFF",
      emoji: "🥒",
      short: "Построй собственную огуречную империю, развивай ферму, заводи питомцев и атакуй конкурентов.",
      more: "Выращивай редкие огурцы, нанимай работников и развивай бизнес. Остерегайся летающих арбузов, разъярённых крокодилов и налогового инспектора. Игра развивается по комментариям подписчиков!",
      url: "https://www.roblox.com/share?code=c1e31598064134499944b08c70dc226b&type=ExperienceDetails&stamp=1797292313096",
    },
    {
      id: "pixelwar",
      title: "Pixel War",
      tags: ["Roblox", "Шутер", "Мультиплеер"],
      genre: "shooter",
      status: "available",
      cover: "img/pixel-war.webp",
      focus: "50% 18%",
      accent: "#FFB21C",
      accent2: "#2FA8FF",
      emoji: "🔫",
      short: "Кубический онлайн-шутер: 750+ видов оружия, умные боты и классические карты.",
      more: "Командный бой, каждый сам за себя, захват флага, захват точек, дуэль и выживание. Прокачка, экипировка, питомцы и свои скины.",
      url: "https://www.roblox.com/share?code=13381c1ea7f5464ba5d3236f0111a9c6&type=ExperienceDetails&stamp=1797292086989",
    },
    {
      id: "overtime",
      title: "OVERTIME",
      tags: ["Roblox", "Хоррор", "Сюжет"],
      genre: "horror",
      status: "available",
      cover: "img/overtime.webp",
      focus: "50% 4%",
      accent: "#FF3B4A",
      accent2: "#5EC8FF",
      emoji: "🕯️",
      short: "Ты снова задержался в офисе. Все ушли, а за окнами — уже не тот мир, что был днём.",
      more: "Пустые кабинеты, гудящие лампы и тень, которая стоит за стеклом чуть дольше, чем должна. Доработай смену и найди дорогу домой.",
      url: "https://www.roblox.com/share?code=207978953ec9f742b3eb4576716dec56&type=ExperienceDetails&stamp=1797292114805",
    },
    {
      id: "treasure",
      title: "Buried Legends",
      tags: ["Roblox", "Симулятор", "Приключения"],
      genre: "sim",
      status: "available",
      cover: "img/treasure.webp",
      focus: "50% 55%",
      accent: "#FFC83D",
      accent2: "#FF7A3D",
      emoji: "🔍",
      short: "Бери металлоискатель и отправляйся за сокровищами, спрятанными под землёй.",
      more: "Исследуй территории, продавай находки и улучшай оборудование. От обычного металлолома до редких сокровищ — никогда не знаешь, что под ногами. Стань настоящим охотником за сокровищами!",
      url: "https://www.roblox.com/share?code=e382c8be50d1814bb8365c46c60105e0&type=ExperienceDetails&stamp=1797292381707",
    },
  ],
};
