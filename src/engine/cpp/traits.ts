/** Questions about types that the engine answers itself, like `std::is_same_v<A, B>`. */
export const TRAITS = [
  'is_same', 'is_integral', 'is_floating_point', 'is_arithmetic', 'is_signed', 'is_unsigned', 'is_pointer', 'is_class', 'is_enum', 'is_const', 'is_reference', 'is_lvalue_reference',
  'is_base_of', 'is_convertible', 'is_copy_constructible', 'is_move_constructible', 'is_nothrow_move_constructible', 'is_default_constructible', 'is_abstract',
  'is_polymorphic', 'is_empty', 'is_final', 'is_constructible', 'is_copy_assignable', 'is_move_assignable', 'is_array', 'is_void', '__is_row', 'tuple_size',
];
