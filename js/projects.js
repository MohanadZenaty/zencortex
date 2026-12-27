// Every project on the site. Order here is the order in the case-study "next" link.
// hero:   the living loop at the top of the project page, [wide screens, phones]
// at:     the point that must stay in view when a very wide screen crops the loop
// covers: what the project shows in the grid under each filter. Loops = [full-width card, phone card, half-width card], one name = a still from media/img.
//         Leave a filter out and the project does not appear under it.
// whole:  the loop is a row of vertical films, so very wide screens show it whole instead of cropping it.
// lamp:   logo artwork that is lit by the pointer, [project page, grid tile]
// rows: each row is laid out edge to edge at the pieces' own proportions (r = width / height), so nothing is cropped.
{
const img = (id, r, alt) => ({ t: "img", id, r, alt });
const film = (id, title, sound) => ({ t: "film", id, r: 0.5625, title, sound });

window.PROJECTS = [
  {
    id: "mr-kumpiro",
    title: "Mr. Kumpiro",
    client: "Street-food restaurant, Lod",
    brief: "A new kumpir shop was about to open and needed a face. We put the baked potato in a suit, gave him sunglasses and a moustache, then built the crew, the neon city and the shopfront around him.",
    made: ["Logo and shop sign", "Six characters", "Launch films", "Boxes, bags and cups", "Window, banner and counter graphics"],
    at: "50% 40%",
    whole: true,
    hero: ["wide/kumpiro-trio", "loop/wall-bag"],
    covers: { all: ["wide/kumpiro-trio", "loop/wall-bag"], branding: "k-logo", mascots: ["wide/kumpiro-trio", "loop/wall-corn"], film: ["wide/kumpiro-trio", "loop/wall-bag"], packaging: ["loop/tile-packs", "loop/tile-packs"], product: "k-table" },
    sections: [
      { title: "On film", text: "The delivery bag ad, a talking introduction and a day in the shop with the whole crew.", rows: [
        [film("kumpiro-bag", "The bag ad", true), film("kumpiro-meet", "Meet Mr. Kumpiro", true), film("kumpiro-crew", "The crew at work", false), img("k-booth", 0.5524, "A waffle and a crepe in suits sharing a table under a neon Mr. Kumpiro sign")]
      ] },
      { title: "The cast", text: "Six menu items, one dress code.", rows: [
        [img("k-cast", 2.2, "Six characters in suits and sunglasses: mac and cheese, corn, hot dog, the potato, crepe and waffle")],
        [img("k-window", 0.978, "Five of the characters standing in a neon city at night, artwork for the shop window"), img("k-face", 1, "Mr. Kumpiro in a suit and mirrored sunglasses at night, a still from the bag ad"), img("k-crew", 0.5524, "The characters lined up outside the shop")]
      ] },
      { title: "On the street", text: "Photographed after installation: the lit sign, the banner above the door and the counter wrap.", rows: [
        [img("k-sign", 0.996, "The lit Mr. Kumpiro sign and Hebrew banner above the shop door at night"), img("k-counterwrap", 1.835, "Food illustrations wrapped around the shop's serving counter")],
        [img("k-banner", 8.7, "Hebrew banner artwork: an experience of flavours, hot, sweet, perfect")]
      ] },
      { title: "In the customer’s hands", text: "Boxes, bags, cups and the fridge front, drawn as one set.", rows: [
        [img("k-bag", 1.189, "Neon delivery bag with the motorcycle character"), img("k-fridge", 1.7418, "Kumpir, hot dog, corn and waffle drawn on a dark brick wall, artwork for the shop fridge"), img("k-crepebox", 1.212, "Triangular crepe box covered in a purple circuit pattern")],
        [img("k-cup", 1.352, "A printed Mr. Kumpiro cup filled with corn"), img("k-logo", 1, "Mr. Kumpiro logo with potato, corn, waffle and hot dog"), img("k-table", 0.5618, "Potato, corn, hot dog, waffle and crepe on a neon-lit table")]
      ] }
    ]
  },
  {
    id: "jana",
    title: "JANA Home Textiles",
    client: "Bedding and home textiles brand",
    brief: "JANA was selling with catalogue photos. The aim was to sell the feeling of the room instead: a warmer mark, a character to speak for the brand and a styled bedroom for every design.",
    made: ["Stitched cotton logo", "Brand mascot", "13 styled product scenes", "Brand films", "Sale campaigns"],
    at: "50% 30%",
    whole: true,
    hero: ["wide/jana", "loop/wall-jana"],
    covers: { all: ["wide/jana", "loop/tile-jana", "loop/duo-jana"], branding: "j-logo", mascots: ["wide/jana", "loop/wall-jana", "loop/duo-jana"], film: ["wide/jana", "loop/tile-jana", "loop/duo-jana"], packaging: "j-sale", product: ["loop/tile-jana", "loop/tile-jana"] },
    sections: [
      { title: "On film", text: "Seven bedrooms joined into one unbroken camera move, and the story of the logo from the cotton field to the needle.", rows: [
        [film("jana-one-take", "Seven rooms, one take", false), img("j-das01", 1, "Teal velvet bedding in a charcoal bedroom with the lit JANA logo on the wall"), film("jana-cotton", "From the field to the stitch", false)]
      ] },
      { title: "The mark and the mascot", text: "The logo is drawn as if it were sewn. Jana wears it.", rows: [
        [img("j-logo", 1, "JANA logo: a stitched cotton flower holding the letter J"), img("j-mascot", 1.333, "Jana the mascot in a burgundy satin tracksuit in a photo studio"), img("j-mascot-bed", 0.5524, "Jana sitting on a cream bed embroidered with butterflies")]
      ] },
      { title: "A room for every design", text: "Each set gets its own light, wall colour and styling.", rows: [
        [img("j-das02", 1, "Rose velvet bedding in a black panelled bedroom"), img("j-das03", 1, "Cream embroidered bedding in a deep green bedroom"), img("j-cr03", 1, "Blue wave-pattern bedding in a petrol bedroom")],
        [img("j-cr01", 1.333, "Cream floral bedding in a pink bedroom"), img("j-cr07", 1.333, "Grey peony bedding in a black bedroom")],
        [img("j-summer", 0.5524, "The bed outdoors in a sunlit garden"), img("j-winter", 0.5524, "The same bed in a snowy forest"), img("j-das04", 1, "Camel velvet bedding in a green bedroom at golden hour")]
      ] },
      { title: "Campaigns", rows: [
        [img("j-sale", 0.5547, "End of 2025 sale poster in Arabic with the mascot"), img("j-nov", 0.5524, "Winter bedding offer lettered in gold on burgundy silk"), img("j-mascot-pj", 1, "Jana in burgundy satin pyjamas in a styled bedroom"), img("j-das07", 1.333, "Beige embroidered bedding in a burgundy bedroom")]
      ] }
    ]
  },
  {
    id: "hebrew-by-ferdous",
    title: "Hebrew by Ferdous",
    client: "Hebrew language institute",
    brief: "Al-Ferdous Institute teaches Hebrew to Arabic speakers, in class and over Zoom. Pupils come for the teacher, so we made her the lead character and gave her a school to stand in.",
    made: ["Seal and logo", "3D character", "39-second launch film", "Posters and stories"],
    at: "50% 34%",
    whole: true,
    hero: ["wide/hebrew-by-ferdous", "loop/wall-ferdous"],
    covers: { all: ["wide/hebrew-by-ferdous", "loop/tile-ferdous", "loop/duo-ferdous"], branding: "f-logo", mascots: ["wide/hebrew-by-ferdous", "loop/tile-ferdous", "loop/duo-ferdous"], film: ["wide/hebrew-by-ferdous", "loop/tile-ferdous", "loop/duo-ferdous"], packaging: "f-2026" },
    sections: [
      { rows: [
        [film("ferdous-reel", "Launch film", true), img("f-logo", 1, "Hebrew by Ferdous seal in navy and rose gold: book, pen and graduation cap"), img("f-char", 0.5524, "The teacher as a 3D character in an embroidered black abaya")],
        [img("f-2026", 0.55, "New year poster: the teacher setting the 2026 numerals in a classroom garden"), img("f-letters", 0.5524, "A playground built from giant wooden Hebrew letters"), img("f-class", 0.5524, "The teacher in her classroom beside the school seal"), img("f-poster", 0.5547, "Arabic course poster with class levels and formats")]
      ] }
    ]
  },
  {
    id: "lipstick-film",
    title: "One lipstick, four sets",
    client: "Studio concept",
    brief: "A self-initiated beauty spot: one lipstick, four sets, thirty seconds. Skin, gloss and product close-ups cut to the beat.",
    note: "Concept work. Not commissioned by or affiliated with the brand shown.",
    made: ["Concept and direction", "30-second vertical film", "Sound"],
    at: "50% 44%",
    whole: true,
    hero: ["wide/lipstick-film", "loop/wall-lipstick"],
    covers: { all: ["wide/lipstick-film", "loop/tile-lipstick", "loop/duo-lipstick"], film: ["wide/lipstick-film", "loop/tile-lipstick", "loop/duo-lipstick"], product: ["loop/wall-lipstick", "loop/wall-lipstick"] },
    sections: [
      { rows: [
        [film("lipstick", "One lipstick, four sets", true), img("l-1", 0.5625, "Model in green satin applying lipstick on a pink set"), img("l-2", 0.5625, "Close-up of glossy pink lips and the lipstick"), img("l-3", 0.5625, "Model in pink glasses and headscarf on a blue set")]
      ] }
    ]
  },
  {
    id: "masked-man",
    title: "The Masked Man",
    client: "Studio original",
    brief: "An original character and the world he waits in: one ceramic mask, one dark coat, one room above the city.",
    made: ["Character design", "Set design", "Teaser film"],
    at: "50% 40%",
    whole: true,
    hero: ["wide/masked-man", "loop/wall-masked"],
    covers: { all: ["wide/masked-man", "loop/tile-masked", "loop/duo-masked"], mascots: ["wide/masked-man", "loop/tile-masked", "loop/duo-masked"], film: ["wide/masked-man", "loop/tile-masked", "loop/duo-masked"] },
    sections: [
      { rows: [
        [film("masked-man", "Teaser", false), img("m-room", 1.777, "Wood-panelled corner office at dusk with a marble desk and an empty lit frame")],
        [img("m-c1", 1.726, "The masked man facing the camera"), img("m-c2", 1.726, "The masked man in three-quarter view"), img("m-c3", 1.726, "The masked man in profile")]
      ] }
    ]
  },
  {
    id: "assi-brothers",
    title: "Assi Brothers",
    client: "Electrical contractors",
    brief: "A gold bolt splits a steel hexagon, with circuit lines, contacts and live arcs running around it. The brothers’ name stands underneath in solid metal, with the trade, electrical works, spelled out below it.",
    made: ["Logo", "Hebrew lettering"],
    mark: true, lamp: ["assi-brothers-wide", "e-lamp"],
    hero: ["wide/assi-brothers", "loop/tile-assi-brothers"],
    covers: { all: ["loop/tile-assi-brothers", "loop/tile-assi-brothers"], branding: ["loop/tile-assi-brothers", "loop/tile-assi-brothers"] },
    sections: [{ rows: [
      [img("e-detail1", 0.8502, "Close-up of the emblem: a gold lightning bolt through a steel and gold hexagon with glowing blue edges"), img("e-logo", 1, "Assi Brothers logo with the name and the words electrical works in Hebrew")],
      [img("e-detail2", 3.4691, "Close-up of the gold Hebrew lettering")]
    ] }]
  },
  {
    id: "shaymaa",
    title: "Shaymaa Photography",
    client: "Photographer",
    brief: "The photographer, her camera and the S of her name in a single line drawing. One ink colour, so it works lit on a wall or stamped on a print.",
    made: ["Logo", "Studio sign design"],
    mark: true, lamp: ["shaymaa-wide", "s-sign"],
    hero: ["wide/shaymaa", "loop/tile-shaymaa"],
    covers: { all: ["loop/tile-shaymaa", "loop/tile-shaymaa"], branding: ["loop/tile-shaymaa", "loop/tile-shaymaa"] },
    sections: [{ rows: [[img("s-detail", 0.889, "Close-up of the line drawing: woman, camera and letter S"), img("s-sign", 1, "Shaymaa Photography logo in a halo-lit circle on a brick wall")]] }]
  },
  {
    id: "albaba",
    title: "Albaba Auto Parts",
    client: "Car spare parts shop, since 2010",
    brief: "The shop’s line is “from the bolt to the car”, so the badge holds all of it: pistons, brake disc, wrenches, a spark plug and a coupe, set inside one gold gear.",
    made: ["Logo badge", "Hebrew lettering"],
    mark: true, lamp: ["albaba-wide", "b-lamp"],
    hero: ["wide/albaba", "loop/tile-albaba"],
    covers: { all: ["loop/tile-albaba", "loop/tile-albaba"], branding: ["loop/tile-albaba", "loop/tile-albaba"] },
    sections: [{ rows: [
      [img("b-detail1", 1.5008, "Close-up of the crossed pistons above a sports car and a brake disc"), img("b-logo", 1, "Albaba Auto Parts badge: a gold gear with the shop name and slogan in Hebrew")],
      [img("b-detail2", 3.4775, "Close-up of the gold Hebrew name")]
    ] }]
  },
  {
    id: "nafas-om-ibrahim",
    title: "Nafas Om Ibrahim",
    client: "Dessert kitchen",
    brief: "The name is lettered in chocolate and caramel, with whipped cream, almond and vanilla blossom doing the rest.",
    made: ["Logo lettering", "Wall mural direction"],
    mark: true, lamp: ["nafas-om-ibrahim-wide", "n-logo"],
    hero: ["wide/nafas-om-ibrahim", "loop/tile-nafas-om-ibrahim"],
    covers: { all: ["loop/tile-nafas-om-ibrahim", "loop/tile-nafas-om-ibrahim"], branding: ["loop/tile-nafas-om-ibrahim", "loop/tile-nafas-om-ibrahim"] },
    sections: [{ rows: [
      [img("n-wall", 1.075, "Early direction painted on a brick wall framed with flowers"), img("n-logo", 1, "Nafas Om Ibrahim lettered in chocolate and caramel with a slice of cake")],
      [img("n-detail", 1.55, "Close-up of the cake, almond and vanilla blossom")]
    ] }]
  },
  {
    id: "amr-gonim",
    title: "Amr Gonim",
    client: "Law office",
    brief: "A monogram with weight. The initials, the scales and a column share one mark, shaped to sit on stone as well as on paper.",
    made: ["Logo", "Building sign design"],
    mark: true, lamp: ["amr-gonim-wide", "a-sign"],
    hero: ["wide/amr-gonim", "loop/tile-amr-gonim"],
    covers: { all: ["loop/tile-amr-gonim", "loop/tile-amr-gonim"], branding: ["loop/tile-amr-gonim", "loop/tile-amr-gonim"] },
    sections: [{ rows: [[img("a-detail", 1.049, "Close-up of the monogram with gold scales and column"), img("a-sign", 1, "AG monogram and name in raised metal on a dark stone facade")]] }]
  },
  {
    id: "hinda",
    title: "Hinda Beauty Salon",
    client: "Beauty salon",
    brief: "Brushes, lipstick, lashes and lips flow into one profile, finished in rose gold.",
    made: ["Logo"],
    mark: true, lamp: ["hinda-wide", "h-logo"],
    hero: ["wide/hinda", "loop/tile-hinda"],
    covers: { all: ["loop/tile-hinda", "loop/tile-hinda"], branding: ["loop/tile-hinda", "loop/tile-hinda"] },
    sections: [{ rows: [[img("h-detail1", 0.667, "Close-up of the brushes, mascara and eye"), img("h-logo", 1, "Hinda Beauty Salon logo: a woman's profile formed by makeup tools")], [img("h-detail2", 2.07, "Close-up of the gold Hinda lettering")]] }]
  }
];
}
