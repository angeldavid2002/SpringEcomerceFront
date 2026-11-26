export {
  useProducts,
  useProduct,
  useCreateProduct,
  useUpdateProduct,
  useDeactivateProduct,
  useDeleteProduct,
} from './hooks/use-products'
export { productsApi, productQueryKeys } from './api/products-api'
export type {
  Product,
  ProductCreate,
  ProductUpdate,
  ProductFilters,
  ProductListParams,
} from './types'
export { ProductCard } from './components/product-card'
export { ProductGrid } from './components/product-grid'
export { ProductFilters as ProductFilterBar } from './components/product-filters'