// Los mismos identificadores sirven para los enlaces del visor, las galerías y las comparaciones.
export const epocas = [
  {
    key:'', label:'Agosto de 1936', title:'El colegio en 1936',
    subtitle:'Ruinas del cuartel del Simancas', street:'1936',
    model:'Inmaculada-1936-blender.glb?v=ruinas8', original:'Inmaculada-1936.glb',
    gallery:'', count:13
  },
  {
    key:'colegio', label:'Antes de 1932', title:'El colegio antes de 1932',
    subtitle:'El colegio antes de la guerra', street:'1932',
    model:'Inmaculada-1932-blender.glb?v=colegio1', original:'conjunto.bin',
    gallery:'colegio/', count:13
  },
  {
    key:'actualidad', label:'Actualidad', title:'El colegio hoy',
    subtitle:'El colegio en la actualidad', street:'hoy',
    model:'Inmaculada-actual-blender.glb?v=hoy1', original:'actual.bin?v=patio24',
    gallery:'hoy/', count:12
  }
];
export const epoca = epocas.find(e=>e.key===new URL(location.href).searchParams.get('epoca')) ?? epocas[0];
export const enlace = (page,e=epoca)=>'./'+page+'.html'+(e.key?'?epoca='+e.key:'');
