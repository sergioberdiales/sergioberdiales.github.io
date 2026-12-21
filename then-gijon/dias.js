const pais='https://elpais.com/',tv='https://www.rtve.es/play/videos/',yt='https://www.youtube.com/watch?v=';
const vecinos=[
['Lola Vega','lola_la_arena','#ad4935'],['Javi Solís','javisinpilas','#257777'],['Marisa','marisa_del_kiosco','#725491'],['Fredo','fredo33','#286399'],['Pili Suárez','pilipumarín','#995073'],['Manolo','manolin','#77552b'],['Santi','santi_esc12','#326956']
];
const dias=[
{fecha:'1987-05-13',titulo:'Una tarde de casete',inicio:'17:30',nota:'Miércoles corriente',posts:[
['00:08',3,'He bajado a tirar la basura con las zapatillas de cuadros. Me he encontrado a la única persona de Gijón a la que no quería ver con las zapatillas de cuadros.'],
['07:12',2,'Abierto el quiosco. A quien dejó ayer un paraguas de cuadritos, que venga a buscarlo. Tengo seis.'],
['08:18',5,'Otra vez el autobús hasta arriba. El señor que lleva el periódico abierto va por Internacional. Los cuatro de alrededor también.'],
['09:45',4,'Leo que ha bajado el paro. Mi hermano empieza el lunes en un taller. Mi madre ya le ha hecho la comida para el lunes. Es miércoles.'],
['11:32',0,'Me quedan dos fotos en el carrete y necesito llevarlo a revelar. ¿A qué le saco dos fotos?'],
['11:48',1,'@lola_la_arena A las otras 34, por si salen mal.'],
['13:10',0,'Dos fotos al gato. En la segunda ya se estaba marchando.'],
['14:27',3,'Diez millones de dólares a una cuenta equivocada, dice el periódico. Llevo toda la mañana actualizando la libreta. Nada.'],
['15:42',6,'Mi padre ha grabado encima de La bola de cristal. Le he quitado la pestañita a las demás cintas y ahora me pregunta por qué no graba el vídeo.'],
['16:35',2,'El de los cromos repes que se pase por el quiosco. Hay dos guajes aquí discutiendo si un escudo vale por tres jugadores o por cinco.'],
['17:09',4,'Quedamos en la Escalerona a y media. Si no estoy, esperad. Si estoy yo y no estáis vosotros, espero. Así de fácil.'],
['17:28',1,'Dos horas esperando a que pongan la canción en la radio y el locutor va y me habla encima del final.'],
['17:36',0,'@javisinpilas Yo la tengo entera. Bueno, al principio se oye a mi madre decir «Javi, a merendar».'],
['18:01',6,'Se busca portero para la playa. No hace falta que sea bueno. Si trae el balón puede jugar de delantero.'],
['18:42',2,'Ya sé de quién es el paraguas de cuadritos. Mío.'],
['19:15',1,'He ido a por la cinta de Lola. La canción no era. La voz de su madre sí.'],
['20:30',5,'Delante del Jovellanos hay dos chavales intentando doblar un póster contra el viento. Llevan un buen rato. Ya tienen público.'],
['21:24',0,'Mi padre ha cogido el teléfono y ha dicho «no está» sin preguntar por quién llamaban. Estábamos todos en casa.'],
['22:18',4,'En casa hemos votado qué ver en la tele. Somos cinco y ha ganado mi padre por un voto a cuatro.'],
['23:41',1,'Le he puesto a la cinta «Mayo 87». La cara B empieza con lo de la merienda. Eso se queda.']
],news:[
['06:30','Empleo','El paro baja en abril en todos los sectores','Las oficinas de empleo contabilizan unos 31.700 inscritos menos. La cifra total sigue rozando los tres millones de personas.',pais+'diario/1987/05/13/economia/547855222_850215.html'],
['07:20','Internacional','Diez millones de dólares en la cuenta equivocada','Un error bancario sale a la luz en las investigaciones del Congreso estadounidense sobre el desvío de fondos a la contra nicaragüense. El nombre de Oliver North vuelve a aparecer en las declaraciones.',pais+'diario/1987/05/13/internacional/547855206_850215.html'],
['10:00','Educación','De cuartel a campus en Leganés','La salida del regimiento Saboya deja espacio para instalar una universidad en el sur de Madrid. Los antiguos terrenos militares cambiarán de uso.',pais+'diario/1987/05/13/madrid/547903462_850215.html'],
['16:25','Mediterráneo','Malta mira hacia Washington','Fenech Adami, nuevo primer ministro maltés, quiere acercar el país a Estados Unidos y tomar distancia respecto a Libia. En casa, pide reconciliación.',pais+'diario/1987/05/13/internacional/547855222_850215.html']
],videos:[
['00:00','La bola de cristal','9 may · Alaska, Danza Invisible y La Orquesta Mondragón.',tv+'la-bola-de-cristal/bola-cristal-09-05-1987/5149584/'],
['00:00','Eurovisión 1987','9 may · Patricia Kraus interpreta «No estás solo».',tv+'festivales-de-eurovision-en-el-archivo-de-rtve/festival-eurovision-1987-patricia-kraus-canto-no-solo/5560932/'],
['21:00','Ahí te quiero ver','13 may · Rosa María Sardá, deporte y una actuación de Bob Geldof.',tv+'ahi-te-quiero-ver/ahi-quiero-ver-13-05-1987/5518571/'],
['22:30','Fin de siglo','13 may · Carmen Martín Gaite, Fernando Rey y Mercedes Sosa con Pablo Lizcano.',tv+'fin-de-siglo-con-pablo-lizcano/13-05-1987-pablo-lizcano/6929333/']
]},
{fecha:'1998-10-22',titulo:'La línea está ocupada',inicio:'18:00',nota:'Jueves corriente',posts:[
['00:15',1,'El módem ha despertado a media casa. La otra media estaba esperando para llamar.'],
['07:04',2,'Quien me ha pagado con un duro pegado con chicle por detrás que sepa que he perdido la batalla. Se lo he dado al del pan.'],
['08:30',4,'He salido con una media negra y otra azul marino. En el portal parecían iguales. En el autobús ya se han dado cuenta tres señoras.'],
['09:49',3,'Acabo de leer que van a poner un certificado para pagar con tarjeta por ordenador. Yo sigo sin atreverme a pedir una pizza por teléfono.'],
['11:15',0,'He llevado a revelar las fotos de las vacaciones. Lo de «para dentro de una hora» es una trampa para que te quedes de tiendas.'],
['12:40',5,'Hoy en la barra del bar se ha resuelto lo de la inmunidad de Pinochet. Dos veces y con resultados distintos.'],
['13:12',0,'Me quedaban fotos de Navidad en el carrete. En una sale el abuelo poniendo el temporizador. Solo sale su mano.'],
['14:50',6,'¿Se puede devolver una cinta al videoclub si has visto media película y te has acordado de que ya la habías visto?'],
['16:10',2,'Me han traído una revista de informática que viene con un CD más grueso que la revista.'],
['17:02',1,'Llevo 38 minutos bajando una canción. Le faltan 4. Ahora 19. Ahora 2 días.'],
['17:56',0,'Javi, sal de Internet un minuto, anda. Llevo desde las cinco intentando llamar a tu casa.'],
['18:06',1,'@lola_la_arena Dime por aquí.'],
['18:12',0,'@javisinpilas Que si tienes Internet.'],
['18:54',4,'Me han hecho una perdida desde una cabina. ¿Y ahora a quién llamo yo?'],
['19:37',3,'¿Alguien tiene el disco de La Oreja de Van Gogh? Me vale grabado. Pongo yo la cinta.'],
['20:09',6,'He grabado los primeros cinco minutos de la película al revés de tanto rebobinar para ver si era la misma. Era.'],
['21:27',1,'Buscando una cinta virgen he encontrado una que pone Mayo 87. Hay una señora llamándome a merendar.'],
['22:22',0,'@javisinpilas Es mi madre. No la borres, anda.'],
['23:51',1,'He pasado lo de la merienda al ordenador. Ocupa medio disquete.']
],news:[
['06:00','Internacional','Londres cuestiona la inmunidad de Pinochet','El Gobierno británico rechaza el argumento diplomático con el que Chile intenta resolver la detención del general en Londres. Santiago sostiene que estaba en misión oficial.',pais+'diario/1998/10/22/portada/909007201_850215.html'],
['07:30','Tecnología','Un certificado para pagar con tarjeta','La Agencia de Certificación Electrónica presenta una credencial para dar seguridad a los pagos electrónicos. Detrás del proyecto están Telefónica, Sermepa, 4B y la CECA.',pais+'diario/1998/10/22/economia/909007219_850215.html'],
['09:10','Gijón','Charla de Parkinson Asturias en Gijón','La asociación, que lleva cerca de un año en la ciudad, reunió ayer a familiares y pacientes con el neurólogo Agustín Acebes. La edición gijonesa recoge el encuentro en su página 8.','https://arxiu.molletvalles.cat/uploads/r/arxiu-hist-ric-municipal-de-mollet-del-vall-s/5/2/9/5296516fe3cb5882a3312fcd754a9816654abe3133a377f86d0933bf5a50e64b/0db71f13-a23a-41c5-ae49-9a4aad947aff-33_71.pdf#page=1','La Nueva España · PDF'],
['13:40','Economía','Bruselas rebaja sus previsiones para 1999','La Comisión Europea calcula ahora que la economía comunitaria crecerá un 2,4 % el año que viene. Hasta ahora esperaba un 3 %. La crisis financiera internacional pesa en la revisión.',pais+'diario/1998/10/22/economia/909007201_850215.html']
],videos:[
['00:00','Música sí','17 oct · La Oreja de Van Gogh, Ella Baila Sola y Enrique Iglesias.',tv+'musica-si/musica-si-17-10-1998/5384315/'],
['00:00','Saber y ganar','9 feb · Una tarde con Jordi Hurtado y los concursantes de La 2.',tv+'saber-y-ganar/saber-ganar-9-2-98/3221317/'],
['00:00','Música sí · Septiembre','12 sep · Rebobina un mes para volver a la música del sábado.',tv+'musica-si/musica-si-1998/1908390/']
]},
{fecha:'2010-07-11',titulo:'Todos al mismo tiempo',inicio:'20:15',nota:'Domingo de final',posts:[
['00:03',6,'Ya es domingo. He tardado dos segundos en ponerme nervioso.'],
['07:36',5,'El del bar ha puesto las sillas mirando para la tele. A las siete y media de la mañana.'],
['08:52',2,'No me quedan banderas. Me quedan dos revistas de pesca y un flotador naranja. Parad de llamar.'],
['10:20',0,'Voy a la Semana Negra a por un libro. Si vuelvo con seis, recordadme que solo iba a por uno.'],
['12:18',1,'Mi sobrino me pregunta si antes del pulpo Paul ya se jugaban mundiales.'],
['13:28',3,'Yo en la porra he puesto 1–0. Ha venido mi cuñado y ha puesto lo mismo pero «con sufrimiento». ¿Se puede?'],
['15:19',4,'Puse el tono del Waka Waka en el Nokia y no sé quitarlo. Si me queréis, mandad SMS.'],
['16:47',6,'En la playa hay un señor con una camiseta naranja. Acaba de aclarar por tercera vez que es del Oviedo y que la camiseta se la regalaron.'],
['17:58',0,'Ocho libros. Y un marcapáginas que me han dado por buena clienta.'],
['18:40',1,'Acabo de poner en Tuenti dónde vemos el partido y ya me ha escrito uno que si llevo sillas. Lo vemos en SU casa.'],
['19:36',2,'Bajo la persiana. Si ganamos, mañana abro a la hora que pueda. Si perdemos, también.'],
['20:12',3,'En mi portal hay cuatro teles con cuatro retardos distintos. Voy a saber si es gol antes de que me llegue el pase.'],
['20:30',6,'Ya está. Han sacado. No encuentro postura.'],
['20:58',4,'Pero ¿esa patada en el pecho? Hasta mi madre ha pedido roja y estaba leyendo.'],
['21:24',0,'Descanso. He abierto tres veces la nevera. No he cogido nada.'],
['21:56',5,'Ese pie de Casillas. En la mesa de al lado un señor le acaba de dar un beso a la tele.'],
['22:23',3,'Prórroga. El del bar acaba de sacar más tortilla. No sabía yo que tenía un plan B.'],
['22:49',1,'Aquí no habla nadie. Se oye el motor de la nevera.'],
['22:56',3,'¡¡¡INIESTAAAA!!! Primero lo gritó el del cuarto y luego todos los demás.'],
['23:08',6,'¡Campeones del mundo! Acabo de abrazar al vecino que lleva seis años diciéndome que no deje la bici en el portal.'],
['23:31',0,'He llamado a mi madre para escuchar cómo se oye desde su calle. Al final hemos dejado los teléfonos juntos a la ventana.'],
['23:54',1,'He grabado los gritos con el móvil. Los voy a guardar en la misma carpeta que lo de la merienda.']
],news:[
['06:30','Mundial','España se cita con Holanda en la final','Esta noche, a las 20:30 en la Península, la selección juega por primera vez la final del Mundial. En el Soccer City de Johannesburgo espera Holanda. Ninguna de las dos ha levantado la copa.',pais+'diario/2010/07/11/portada/1278799202_850215.html'],
['08:00','Gijón','Larry Niven, esta tarde en la Semana Negra','El programa del domingo anuncia una tertulia sobre mitos a las cuatro. A las cinco y media, el escritor de ciencia ficción Larry Niven conversará con Juan Miguel Aguilera en la Carpa del Encuentro.','https://crucedecables.blogspot.com/2010/07/xxiii-semana-negra-de-gijon-programa-11.html','Cruce de Cables · Agenda'],
['20:54','En la grada','Nadal y Gasol, en el Soccer City','La reina Sofía y los príncipes de Asturias acompañan a la selección desde la tribuna. Entre los asistentes también están Rafael Nadal, Pau Gasol y el actor Morgan Freeman.',pais+'deportes/2010/07/11/actualidad/1278832923_850215.html'],
['21:48','Tour de Francia','Schleck gana terreno en Avoriaz','En la primera gran cita de montaña, Andy Schleck ha conseguido distanciar a Alberto Contador. El español resta importancia al tiempo perdido en los Alpes.',pais+'deportes/2010/07/11/actualidad/1278832921_850215.html'],
['23:35','Mundial','Casillas levanta la Copa del Mundo','España es campeona por primera vez. Andrés Iniesta ha deshecho el empate en la prórroga y el capitán ha recibido el trofeo en Johannesburgo.',pais+'deportes/2010/07/11/videos/1278832923_870215.html']
],videos:[
['00:00','Waka Waka (Esto es África)','Shakira · 14 jun 2010 · La canción del Mundial.',yt+'dzsuE5ugxf4'],
['00:00','Evolution of Dance','Judson Laipply · 2006 · Seis minutos de historia del baile.',yt+'dMH0bHeiRNg'],
['00:00','Me at the zoo','jawed · 2005 · Una visita muy breve a los elefantes.',yt+'jNQXAC9IVRw']
]}]
