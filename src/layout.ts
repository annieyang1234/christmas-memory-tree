export const portrait=new URLSearchParams(location.search).get('layout')==='portrait';
document.documentElement.dataset.layout=portrait?'portrait':'landscape';
