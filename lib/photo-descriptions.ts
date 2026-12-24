import type { Locale } from "@/lib/i18n";

// Descripciones de las fotos de la web (texto alternativo), en español,
// inglés y francés. La clave es "categoría/archivo" sin la marca de tiempo del Blob.
// Para una foto nueva basta agregar una línea aquí; si no está, se usa el
// texto del panel /admin o una descripción genérica.
const DESCRIPTIONS: Record<string, [es: string, en: string, fr: string]> = {
  // Naturaleza
  "naturaleza/20260925-dsc05692-2": ["Pato joyuyo nadando en un estanque", "Wood duck swimming in a pond", "Canard branchu nageant dans un étang"],
  "naturaleza/dsc0010": ["Jirafa en blanco y negro", "Giraffe in black and white", "Girafe en noir et blanc"],
  "naturaleza/dsc0512": ["Búho de frente con ojos amarillos", "Owl facing the camera with yellow eyes", "Hibou de face aux yeux jaunes"],
  "naturaleza/dsc2340": ["Dos rinocerontes blancos pastando", "Two white rhinos grazing", "Deux rhinocéros blancs en train de brouter"],
  "naturaleza/dsc2811": ["Pico picapinos en una rama", "Great spotted woodpecker on a branch", "Pic épeiche sur une branche"],
  "naturaleza/dsc4476": ["Petirrojo europeo en una rama", "European robin on a branch", "Rouge-gorge sur une branche"],
  "naturaleza/dsc5006": ["Pareja de martines pescadores pío en una rama", "Pair of pied kingfishers on a branch", "Couple de martins-pêcheurs pie sur une branche"],
  "naturaleza/dsc5299": ["Picozapato con el pico abierto en Uganda", "Shoebill with its bill open in Uganda", "Bec-en-sabot le bec ouvert en Ouganda"],
  "naturaleza/dsc5324": ["Picozapato de frente en Uganda", "Shoebill facing the camera in Uganda", "Bec-en-sabot de face en Ouganda"],
  "naturaleza/dsc5369": ["Martín pescador malaquita en una rama", "Malachite kingfisher on a reed", "Martin-pêcheur huppé sur un roseau"],
  "naturaleza/dsc5598": ["Carraca lila posada en una rama", "Lilac-breasted roller on a branch", "Rollier à longs brins sur une branche"],
  "naturaleza/dsc5824": ["Cebra cruzando el agua", "Zebra crossing the water", "Zèbre traversant l'eau"],
  "naturaleza/dsc6664": ["Pelícanos blancos en la orilla de un lago", "Great white pelicans on a lakeshore", "Pélicans blancs sur la rive d'un lac"],
  "naturaleza/dsc7356": ["Cisne negro con gotas en el pico", "Black swan with water dripping from its beak", "Cygne noir avec des gouttes au bec"],
  "naturaleza/dsc7497": ["Serpentario caminando en la sabana", "Secretary bird walking in the savanna", "Messager sagittaire marchant dans la savane"],
  "naturaleza/dsc7574": ["Arrendajo entre hojas de hiedra", "Eurasian jay among ivy leaves", "Geai des chênes dans le lierre"],
  "naturaleza/dsc7798-edit": ["Manada de elefantes con crías en blanco y negro", "Elephant herd with calves in black and white", "Troupeau d'éléphants avec leurs petits en noir et blanc"],
  "naturaleza/dsc8379": ["León joven descansando en la hierba", "Young lion resting in the grass", "Jeune lion couché dans l'herbe"],
  "naturaleza/dsc8736": ["Leonas jóvenes descansando sobre una roca", "Young lionesses resting on a rock", "Jeunes lionnes couchées sur un rocher"],
  "naturaleza/dsc8741": ["Garcilla bueyera en vuelo", "Cattle egret in flight", "Héron garde-bœufs en vol"],
  "naturaleza/dsc9857": ["Ave rapaz en vuelo", "Bird of prey in flight", "Rapace en vol"],
  "naturaleza/20260104-dsc4417": ["Carbonero común en una rama", "Great tit on a branch", "Mésange charbonnière sur une branche"],
  "naturaleza/20260606-dsc3560": ["Gorila de montaña en Bwindi, Uganda", "Mountain gorilla in Bwindi, Uganda", "Gorille des montagnes à Bwindi, Ouganda"],
  "naturaleza/20260606-dsc3763": ["Gorila de montaña entre helechos en Bwindi, Uganda", "Mountain gorilla among ferns in Bwindi, Uganda", "Gorille des montagnes parmi les fougères à Bwindi, Ouganda"],
  "naturaleza/20260612-dsc8084": ["Leopardo en un árbol", "Leopard in a tree", "Léopard dans un arbre"],
  "naturaleza/20260613-dsc9219-edit": ["Cachorro de guepardo en la hierba", "Cheetah cub in the grass", "Jeune guépard dans l'herbe"],
  // Retratos
  "retratos/dsc0115": ["Mujer masái con su bebé en Tanzania", "Maasai woman carrying her baby in Tanzania", "Femme massaï portant son bébé en Tanzanie"],
  "retratos/dsc0117": ["Hombre masái con manto azul en Tanzania", "Maasai man in a blue shuka in Tanzania", "Homme massaï au manteau bleu en Tanzanie"],
  "retratos/dsc0134-2": ["Niño masái frente a su casa en Tanzania", "Maasai child in front of his home in Tanzania", "Enfant massaï devant sa maison en Tanzanie"],
  "retratos/dsc5025": ["Hombre remando una canoa de madera", "Man paddling a wooden canoe", "Homme pagayant dans une pirogue en bois"],
  "retratos/dsc6337": ["Mujer cargando leña en blanco y negro", "Woman carrying firewood, black and white", "Femme portant du bois en noir et blanc"],
  "retratos/1c898c8c-246f-49d0-a59e-bc6e576e0548-1-all-58927": ["Bartender con brazos cruzados en blanco y negro", "Bartender with crossed arms, black and white", "Barman bras croisés en noir et blanc"],
  "retratos/20250425-dsc4902": ["Hombre escribiendo junto a una ventana", "Man writing by a window", "Homme écrivant près d'une fenêtre"],
  "retratos/20250802-dsc2782": ["Hombre con sombrero de copa y túnica azul en la calle", "Man in a top hat and blue robe on the street", "Homme en haut-de-forme et tunique bleue dans la rue"],
  "retratos/20260105-dsc4752": ["Hombre con sombrero bajo la nieve", "Man in a hat in the snow", "Homme au chapeau sous la neige"],
  "retratos/20260322-dsc7316": ["Hombre tocando la flauta junto al agua", "Man playing the flute by the water", "Homme jouant de la flûte au bord de l'eau"],
  "retratos/20260407-dsc7425": ["Fotógrafo con su cámara en blanco y negro", "Photographer with his camera, black and white", "Photographe avec son appareil en noir et blanc"],
  "retratos/20260817-dsc05905-2": ["Retrato de mujer en blanco y negro", "Portrait of a woman, black and white", "Portrait de femme en noir et blanc"],
  "retratos/20260820-dsc07050": ["Mujer sentada en unas escaleras con flores", "Woman sitting on steps with flowers", "Femme assise sur des marches avec des fleurs"],
  "retratos/20260820-dsc07510": ["Mujer pensativa en blanco y negro", "Thoughtful woman, black and white", "Femme pensive en noir et blanc"],
  "retratos/dsc00494": ["Pareja abrazada con copa de vino", "Couple embracing with a glass of wine", "Couple enlacé avec un verre de vin"],
  // Eventos
  "eventos/dsc07044": ["Modelo pelirroja en Paris Fashion Week", "Red-haired model at Paris Fashion Week", "Mannequin rousse à la Fashion Week de Paris"],
  "eventos/dsc07048": ["Invitada sonriente frente al Louvre, París", "Smiling guest in front of the Louvre, Paris", "Invitée souriante devant le Louvre, Paris"],
  "eventos/dsc07054": ["Invitada con capa negra frente al Louvre, París", "Guest in a black cape in front of the Louvre, Paris", "Invitée en cape noire devant le Louvre, Paris"],
  "eventos/dsc07543": ["Perro salchicha con sombrero de paja", "Dachshund wearing a straw hat", "Teckel coiffé d'un chapeau de paille"],
  "eventos/dsc07695": ["Perro salchicha con suéter de rayas amarillas", "Dachshund in a yellow striped sweater", "Teckel en pull à rayures jaunes"],
  "eventos/dsc07739": ["Perro salchicha de pelo duro con boina roja", "Wire-haired dachshund in a red beret", "Teckel à poil dur en béret rouge"],
  "eventos/dsc07773": ["Perro salchicha disfrazado de unicornio", "Dachshund dressed as a unicorn", "Teckel déguisé en licorne"],
  "eventos/dsc07818": ["Corgi en brazos de su dueña", "Corgi in its owner's arms", "Corgi dans les bras de sa maîtresse"],
  "eventos/dsc07915": ["Perro salchicha con boina y camiseta de rayas", "Dachshund in a beret and striped shirt", "Teckel en béret et marinière"],
  "eventos/dsc07939": ["Hombre cargando un perro salchicha entre globos", "Man holding a dachshund among balloons", "Homme portant un teckel au milieu des ballons"],
  "eventos/dsc08074": ["Perro salchicha con corona dorada", "Dachshund wearing a gold crown", "Teckel portant une couronne dorée"],
  "eventos/dsc08342": ["Músico tocando el clarinete", "Musician playing the clarinet", "Musicien jouant de la clarinette"],
  "eventos/dsc5962": ["Soldados en desfile con uniforme de gala", "Soldiers in dress uniform on parade", "Soldats en grande tenue lors d'un défilé"],
  "eventos/dsc6360": ["Invitada riendo en Paris Fashion Week", "Guest laughing at Paris Fashion Week", "Invitée riant à la Fashion Week de Paris"],
  "eventos/dsc6470": ["Invitada con vestido verde en Paris Fashion Week", "Guest in a green dress at Paris Fashion Week", "Invitée en robe verte à la Fashion Week de Paris"],
  "eventos/dsc6520": ["Invitada con chaqueta de cuero en Paris Fashion Week", "Guest in a leather jacket at Paris Fashion Week", "Invitée en veste de cuir à la Fashion Week de Paris"],
  "eventos/dsc6612": ["Invitada con chaqueta de gamuza en Paris Fashion Week", "Guest in a suede jacket at Paris Fashion Week", "Invitée en veste de daim à la Fashion Week de Paris"],
  "eventos/dsc6934": ["Invitada con blazer blanco en Paris Fashion Week", "Guest in a white blazer at Paris Fashion Week", "Invitée en blazer blanc à la Fashion Week de Paris"],
  "eventos/dsc6965": ["Invitada con gafas de sol en Paris Fashion Week", "Guest in sunglasses at Paris Fashion Week", "Invitée en lunettes de soleil à la Fashion Week de Paris"],
  "eventos/dsc7217": ["Invitada con abrigo de piel de serpiente en París", "Guest in a snakeskin coat in Paris", "Invitée en manteau python à Paris"],
  "eventos/1-perro-sombrero-sin-recorte": ["Perro con sombrero de paja", "Dog wearing a straw hat", "Chien coiffé d'un chapeau de paille"],
  "eventos/2-perro-corona": ["Perro con corona dorada", "Dog wearing a gold crown", "Chien portant une couronne dorée"],
  "eventos/3-perro-boina": ["Perro con boina", "Dog wearing a beret", "Chien coiffé d'un béret"],
  "eventos/4-perro-unicornio": ["Perro disfrazado de unicornio", "Dog dressed as a unicorn", "Chien déguisé en licorne"],
  // Viajes y arquitectura
  "viajes/dsc0496": ["Galería de estatuas en un palacio", "Statue gallery in a palace", "Galerie de statues dans un palais"],
  "viajes/dsc0530": ["Fachada del Palacio de Versalles", "Façade of the Palace of Versailles", "Façade du château de Versailles"],
  "viajes/dsc07323": ["Canal con árboles en Ámsterdam", "Tree-lined canal in Amsterdam", "Canal bordé d'arbres à Amsterdam"],
  "viajes/dsc07808": ["Casas de colores en la costa de Cinque Terre, Italia", "Colorful houses on the Cinque Terre coast, Italy", "Maisons colorées sur la côte des Cinque Terre, Italie"],
  "viajes/dsc2587": ["Jardines a la francesa junto a un castillo", "French formal gardens beside a château", "Jardins à la française près d'un château"],
  "viajes/dsc2756": ["Torres y chimeneas del castillo de Chambord", "Towers and chimneys of the Château de Chambord", "Tours et cheminées du château de Chambord"],
  "viajes/dsc2760": ["Castillo de Chambord reflejado en el agua", "Château de Chambord reflected in the water", "Château de Chambord se reflétant dans l'eau"],
  "viajes/dsc4627": ["Pirámide del Louvre de noche, París", "The Louvre pyramid at night, Paris", "La pyramide du Louvre de nuit, Paris"],
  "viajes/dsc5033": ["Calle empedrada de un casco antiguo", "Cobbled street in an old town", "Rue pavée d'une vieille ville"],
  "viajes/dsc6418": ["Edificio clásico de esquina", "Classic corner building", "Immeuble classique d'angle"],
  "viajes/dsc7831": ["Edificio de piedra con hiedra", "Stone building covered in ivy", "Bâtiment en pierre couvert de lierre"],
  "viajes/dsc8003": ["Calle de Edimburgo al atardecer", "Edinburgh street at dusk", "Rue d'Édimbourg au crépuscule"],
};

export function photoKey(src: string): string | null {
  const match = src.match(/(naturaleza|retratos|eventos|viajes)\/([^/?#]+?)(?:-\d{13})?\.\w+(?:$|[?#])/i);
  return match ? `${match[1]}/${match[2].toLowerCase()}` : null;
}

export function photoDescription(src: string, locale: Locale): string | null {
  const key = photoKey(src);
  const entry = key ? DESCRIPTIONS[key] : undefined;
  return entry ? entry[{ es: 0, en: 1, fr: 2 }[locale]] : null;
}
