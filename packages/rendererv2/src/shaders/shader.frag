#version 300 es

precision mediump float;
precision mediump sampler2DArray;

uniform sampler2DArray u_textures;

in vec3 v_normal;
in vec4 v_color;
in vec2 v_tex_coord;
flat in int v_selected_texture;

out vec4 frag_color;

void main() {
  if (v_selected_texture < 0) {
    frag_color = v_color;
  } else {
    frag_color = texture(u_textures, vec3(v_tex_coord, float(v_selected_texture))) * v_color;
  }
}
