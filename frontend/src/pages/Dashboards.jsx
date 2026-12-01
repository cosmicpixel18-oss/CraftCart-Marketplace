import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import { PageTitle, Image } from '../components/Common';
import { useAuth } from '../context/AuthContext';

export function ArtistDashboard() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () =>
    api.get('/products', { params: { artist: user._id } })
      .then(r => setProducts(r.data.products));

  useEffect(() => {
    load();

    api.get('/orders/artist')
      .then(r => setOrders(r.data.orders))
      .catch(() => {});
  }, []);

  const del = async id => {
    if (!confirm('Delete this product?')) return;

    try {
      await api.delete(`/products/${id}`);
      load();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Delete failed.');
    }
  };

  const status = async (id, s) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: s });

      const r = await api.get('/orders/artist');
      setOrders(r.data.orders);
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not update status.');
    }
  };

  return (
    <main className="container section">

      <div className="dashboard-heading">
        <PageTitle
          eyebrow="YOUR CREATIVE STUDIO"
          title={`Hello, ${user.name}`}
          description="Manage your creations and keep an eye on orders."
        />

        <Link className="btn btn-primary" to="/artist/products/new">
          + Add a product
        </Link>
      </div>

      {msg && <p className="notice">{msg}</p>}

      <h2 className="subheading">
        Your products ({products.length})
      </h2>

      <div className="manage-list">
        {products.map(p => (
          <div className="manage-row" key={p._id}>

            <Image src={p.imageUrl} alt={p.name} />

            <div>
              <b>{p.name}</b>
              <small>{p.category} · ₹{p.price}</small>
            </div>

            <Link
              className="btn btn-light btn-small"
              to={`/artist/products/${p._id}/edit`}
            >
              Edit
            </Link>

            <button
              className="text-button danger"
              onClick={() => del(p._id)}
            >
              Delete
            </button>

          </div>
        ))}
      </div>

      <h2 className="subheading">
        Orders containing your creations
      </h2>

      {orders.map(o => (
        <div className="order-card" key={o._id}>

          <div className="order-head">
            <b>{o.user?.name || 'Customer'} · ₹{o.total}</b>
            <span className="status">{o.status}</span>
          </div>

          {o.items
            .filter(i => i.artist === user._id || i.artist?._id === user._id)
            .map(i => (
              <p key={i._id || i.name}>
                {i.name} × {i.quantity}
              </p>
            ))}

          <div className="inline-actions">
            <button
              className="btn btn-light btn-small"
              onClick={() => status(o._id, 'Processing')}
            >
              Mark processing
            </button>

            <button
              className="btn btn-light btn-small"
              onClick={() => status(o._id, 'Shipped')}
            >
              Mark shipped
            </button>
          </div>

        </div>
      ))}

    </main>
  );
}


export function ProductForm({ edit = false }) {

  // Correctly retrieve the product ID from the URL
  const { id } = useParams();

  const [f, setF] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Pottery',
    imageUrl: '',
    stock: 10
  });

  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(edit);

  // Load existing product details when editing
  useEffect(() => {

    if (!edit) {
      setLoading(false);
      return;
    }

    if (!id) {
      setMsg('Product ID is missing.');
      setLoading(false);
      return;
    }

    api.get(`/products/${id}`)
      .then(r => {
        const p = r.data.product;

        setF({
          name: p.name || '',
          description: p.description || '',
          price: p.price ?? '',
          category: p.category || 'Pottery',
          imageUrl: p.imageUrl || '',
          stock: p.stock ?? 10
        });
      })
      .catch(e => {
        setMsg(e.response?.data?.message || 'Could not load product.');
      })
      .finally(() => {
        setLoading(false);
      });

  }, [id, edit]);


  // Save product
  const submit = async e => {
    e.preventDefault();

    try {

      if (edit) {
        await api.put(`/products/${id}`, f);
      } else {
        await api.post('/products', f);
      }

      setMsg('Product saved successfully.');

    } catch (x) {
      setMsg(x.response?.data?.message || 'Could not save product.');
    }
  };


  if (loading) {
    return (
      <main className="container section">
        <p>Loading product details...</p>
      </main>
    );
  }


  return (
    <main className="container section narrow">

      <PageTitle
        eyebrow="YOUR CREATIVE STUDIO"
        title={edit ? 'Edit product' : 'Add a creation'}
        description="Share the details of your handmade piece."
      />

      <form className="form card-form" onSubmit={submit}>

        <label>
          Product name
          <input
            required
            value={f.name}
            onChange={e => setF({ ...f, name: e.target.value })}
          />
        </label>

        <label>
          Description
          <textarea
            required
            rows="4"
            value={f.description}
            onChange={e => setF({ ...f, description: e.target.value })}
          />
        </label>

        <label>
          Price (₹)
          <input
            type="number"
            min="0"
            required
            value={f.price}
            onChange={e => setF({ ...f, price: e.target.value })}
          />
        </label>

        <label>
          Category
          <select
            value={f.category}
            onChange={e => setF({ ...f, category: e.target.value })}
          >
            {['Pottery', 'Jewellery', 'Crochet', 'Paintings', 'Candles', 'Decor'].map(x => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>

        <label>
          Image URL
          <input
            value={f.imageUrl}
            onChange={e => setF({ ...f, imageUrl: e.target.value })}
            placeholder="https://…"
          />
        </label>

        <label>
          Available stock
          <input
            type="number"
            min="0"
            value={f.stock}
            onChange={e => setF({ ...f, stock: e.target.value })}
          />
        </label>

        <button className="btn btn-primary">
          {edit ? 'Save changes' : 'Publish product'}
        </button>

        {msg && <p className="notice">{msg}</p>}

      </form>

    </main>
  );
}


export function AdminDashboard() {

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/admin/overview').then(r => setStats(r.data.stats));
    api.get('/admin/users').then(r => setUsers(r.data.users));
    api.get('/admin/orders').then(r => setOrders(r.data.orders));
  };

  useEffect(() => {
    load();
  }, []);

  const role = async (id, role) => {
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      load();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not change role.');
    }
  };

  const del = async id => {
    if (!confirm('Delete this user?')) return;

    try {
      await api.delete(`/admin/users/${id}`);
      load();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not delete user.');
    }
  };

  const status = async (id, s) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: s });
      load();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not update order.');
    }
  };

  return (
    <main className="container section">

      <PageTitle
        eyebrow="CRAFTCART CONTROL ROOM"
        title="Admin dashboard"
        description="A quick view of the marketplace."
      />

      {msg && <p className="notice">{msg}</p>}

      <div className="stats-grid">

        {stats && Object.entries(stats).map(([k, v]) => (
          <div className="stat-card" key={k}>
            <small>{k.replace(/([A-Z])/g, ' $1')}</small>
            <b>{k === 'orderValue' ? `₹${v}` : v}</b>
          </div>
        ))}

      </div>

      <h2 className="subheading">Users and artists</h2>

      <div className="table-wrap">

        <table>

          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {users.map(u => (
              <tr key={u._id}>

                <td>{u.name}</td>
                <td>{u.email}</td>

                <td>
                  <select
                    value={u.role}
                    onChange={e => role(u._id, e.target.value)}
                  >
                    <option>customer</option>
                    <option>artist</option>
                    <option>admin</option>
                  </select>
                </td>

                <td>
                  <button
                    className="text-button danger"
                    onClick={() => del(u._id)}
                  >
                    Delete
                  </button>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

      <h2 className="subheading">All orders</h2>

      {orders.map(o => (
        <div className="order-card" key={o._id}>

          <div className="order-head">
            <b>{o.user?.name} · ₹{o.total}</b>
            <span className="status">{o.status}</span>
          </div>

          <p>
            {o.items.map(i => `${i.name} × ${i.quantity}`).join(' · ')}
          </p>

          <div className="inline-actions">

            {['Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
              <button
                key={s}
                className="btn btn-light btn-small"
                onClick={() => status(o._id, s)}
              >
                {s}
              </button>
            ))}

          </div>

        </div>
      ))}

    </main>
  );
}