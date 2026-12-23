/*
  Admin products tab with Add/Edit form, live search filter, and inventory table.

  | Package / Module | Purpose |
  | lucide-react     | Provides edit, delete, and search icons. |
  | formatINR        | Formats product prices in Indian Rupees. |
  | SafeImage        | Displays product thumbnails with fallback support. |
*/
import { Pencil, Trash2, Search } from 'lucide-react';
import { formatINR } from '../../utils/currency';
import SafeImage from '../SafeImage';

const AdminProductsTab = ({
  products,
  categories,
  showForm,
  editingId,
  formData,
  savingProduct,
  productSearch,
  onSearchChange,
  onFormChange,
  onSaveProduct,
  onCancelForm,
  onOpenEdit,
  onDeleteProduct,
  onQuickStockChange,
}) => {
  // Live Eco Score preview in the form; backend recalculates and clamps the final score on save.
  const livePreviewEcoScore =
    Number(formData.materialScore || 0) +
    Number(formData.reusabilityScore || 0) +
    Number(formData.packagingScore || 0) +
    Number(formData.lifecycleScore || 0);

  // Filter products client-side by name, category, or badge.
  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.ecoBadge?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Add or Edit Product Form */}
      {showForm && (
        <div className="card" style={{ padding: '1.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>
              {editingId ? 'Edit Product' : 'Add New Sustainable Product'}
            </h2>
            <button type="button" className="btn btn-outline btn-sm btn-pill" onClick={onCancelForm}>
              Cancel
            </button>
          </div>

          <form onSubmit={onSaveProduct}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input name="name" className="form-input" value={formData.name} onChange={onFormChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select name="category" className="form-select" value={formData.category} onChange={onFormChange}>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input name="price" type="number" step="0.01" min="0" className="form-input" value={formData.price} onChange={onFormChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Stock Quantity *</label>
                <input name="stock" type="number" min="0" className="form-input" value={formData.stock} onChange={onFormChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Image Path / URL *</label>
                <input name="image" className="form-input" value={formData.image} onChange={onFormChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Eco Badge Label</label>
                <input name="ecoBadge" className="form-input" placeholder="e.g., Plastic-Free" value={formData.ecoBadge} onChange={onFormChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea name="description" rows="3" className="form-textarea" value={formData.description} onChange={onFormChange} required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Primary Material *</label>
                <input name="material" className="form-input" placeholder="e.g., FSC Bamboo" value={formData.material} onChange={onFormChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Reusability *</label>
                <input name="reusability" className="form-input" placeholder="e.g., Multi-year reusable" value={formData.reusability} onChange={onFormChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Packaging Type *</label>
                <input name="packagingType" className="form-input" placeholder="e.g., Recycled kraft box" value={formData.packagingType} onChange={onFormChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Sustainability Characteristics (comma-separated)</label>
              <input
                name="sustainabilityCharacteristics"
                className="form-input"
                placeholder="Biodegradable, Plastic-free packaging, Low-water crop"
                value={formData.sustainabilityCharacteristics}
                onChange={onFormChange}
              />
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'var(--color-cream)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <strong>Eco Score Rubric Inputs</strong>
                <span className="eco-badge">Preview Total: {livePreviewEcoScore} / 100</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}>
                <div>
                  <label className="form-label">Material (0–30)</label>
                  <input name="materialScore" type="number" min="0" max="30" className="form-input" value={formData.materialScore} onChange={onFormChange} />
                </div>
                <div>
                  <label className="form-label">Reusability (0–30)</label>
                  <input name="reusabilityScore" type="number" min="0" max="30" className="form-input" value={formData.reusabilityScore} onChange={onFormChange} />
                </div>
                <div>
                  <label className="form-label">Packaging (0–20)</label>
                  <input name="packagingScore" type="number" min="0" max="20" className="form-input" value={formData.packagingScore} onChange={onFormChange} />
                </div>
                <div>
                  <label className="form-label">Lifecycle (0–20)</label>
                  <input name="lifecycleScore" type="number" min="0" max="20" className="form-input" value={formData.lifecycleScore} onChange={onFormChange} />
                </div>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', cursor: 'pointer' }}>
              <input type="checkbox" name="featured" checked={formData.featured} onChange={onFormChange} />
              Feature this product on the Homepage
            </label>

            <button type="submit" className="btn btn-primary btn-pill" disabled={savingProduct}>
              {savingProduct ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
            </button>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '380px' }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)' }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.35rem' }}
            placeholder="Filter products by name, category, or badge..."
            value={productSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Filter admin products"
          />
        </div>
        <span style={{ fontSize: '0.86rem', color: 'var(--color-muted)' }}>
          Showing <strong className="tabular-nums">{filteredProducts.length}</strong> of {products.length} products
        </span>
      </div>

      {/* Products & Inventory Table */}
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Eco Score</th>
              <th>Inventory</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => (
              <tr key={p._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <SafeImage
                      src={p.image}
                      alt={p.name}
                      style={{ width: '46px', height: '46px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700 }}>{p.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                        {p.ecoBadge} {p.featured ? '· Featured' : ''}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{p.category}</td>
                <td><strong className="tabular-nums">{formatINR(p.price)}</strong></td>
                <td>
                  <span className="eco-badge">{p.ecoScore}/100</span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ padding: '0.2rem 0.55rem' }}
                      onClick={() => onQuickStockChange(p, -1)}
                      aria-label={`Decrease stock for ${p.name}`}
                    >
                      -
                    </button>
                    <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700 }}>{p.stock}</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ padding: '0.2rem 0.55rem' }}
                      onClick={() => onQuickStockChange(p, 1)}
                      aria-label={`Increase stock for ${p.name}`}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-pill"
                      onClick={() => onOpenEdit(p)}
                      title="Edit Product"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm btn-pill"
                      onClick={() => onDeleteProduct(p)}
                      title="Delete Product"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProductsTab;
