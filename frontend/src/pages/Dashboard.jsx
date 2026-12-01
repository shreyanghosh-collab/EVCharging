
import { useState, useEffect } from 'react';

import {
    Activity,
    Building2,
    CalendarDays,
    ChartNoAxesCombined,
    Users,
    Wallet,
    PlugZap,
    Plus,
    RefreshCw,
    CheckCircle2,
    Clock3,
    MessageSquare,
    Receipt,
    LogOut,
    LayoutDashboard,
    MapPin,
    Star,
    ShieldCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';

export default function Dashboard() {

    const { user } = useAuth();

    const role = user?.role || 'CUSTOMER';

    const [tab, setTab] = useState('Overview');
    const [stats, setStats] = useState({});
    const [rows, setRows] = useState([]);
    const [stations, setStations] = useState([]);
    const [monthly, setMonthly] = useState([]);
    const [profile, setProfile] = useState({});
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');
    const [notice, setNotice] = useState('');
    const [form, setForm] = useState({});
    const [customerLocation, setCustomerLocation] = useState(null);
    const [locationMessage, setLocationMessage] = useState('');

    // PAYMENT STATES
    const [paymentBooking, setPaymentBooking] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('UPI');
    const [paymentBusy, setPaymentBusy] = useState(false);
    const [paymentDetail, setPaymentDetail] = useState('');

    const prefix =
        role === 'ADMIN'
            ? '/admin'
            : role === 'OWNER'
                ? '/owner'
                : '/customer';

    const menus =
        role === 'ADMIN'
            ? [
                'Overview',
                'Users',
                'Stations',
                'Sessions',
                'Payments',
                'Complaints',
                'Reviews'
            ]
            : role === 'OWNER'
                ? [
                    'Overview',
                    'My stations',
                    'Bookings',
                    'Sessions',
                    'Payments',
                    'Feedback'
                ]
                : [
                    'Overview',
                    'Stations',
                    'My bookings',
                    'Sessions',
                    'Payments',
                    'Reviews & feedback',
                    'Profile & vehicles'
                ];

    const get = async (path) => {
        const { data } = await api.get(path);
        return data;
    };

    // ==========================================
    // LOAD DASHBOARD DATA
    // ==========================================

    const refresh = async () => {

        setLoading(true);

        try {

            // Dashboard statistics
            try {

                const dashboardStats = await get(prefix + '/dashboard');

                setStats(dashboardStats || {});

            } catch (e) {

                console.error('Dashboard statistics API failed:', {
                    url: e.config?.url,
                    status: e.response?.status,
                    response: e.response?.data,
                    error: e.message
                });

                setStats({});
            }

            // ADMIN DATA
            if (role === 'ADMIN') {

                try {

                    setStations(await get('/admin/stations'));

                } catch (e) {

                    console.error('Admin stations API failed:', e);
                }

                try {

                    setMonthly(
                        await get('/admin/reports/monthly-revenue')
                    );

                } catch (e) {

                    console.error('Monthly revenue API failed:', e);
                }
            }

            // OWNER DATA
            if (role === 'OWNER') {

                try {

                    setStations(await get('/owner/stations'));

                } catch (e) {

                    console.error('Owner stations API failed:', e);
                }
            }

            // CUSTOMER DATA
            if (role === 'CUSTOMER') {

                try {

                    setStations(await get('/public/stations'));

                } catch (e) {

                    console.error('Customer stations API failed:', e);
                }
            }

        } finally {

            setLoading(false);
        }
    };

    // ==========================================
    // LOAD SELECTED TAB DATA
    // ==========================================

    const loadTab = async (t = tab) => {

        setRows([]);
        setErr('');

        try {

            if (t === 'Profile & vehicles') {

                const [pr, vs] = await Promise.all([
                    get('/customer/profile'),
                    get('/customer/vehicles')
                ]);

                setProfile(pr);
                setVehicles(vs);

                return;
            }

            let path = '';

            if (t === 'Users') {
                path = '/admin/users';
            }

            if (t === 'Stations') {

                path =
                    role === 'ADMIN'
                        ? '/admin/stations'
                        : '/public/stations';
            }

            if (t === 'My stations') {
                path = '/owner/stations';
            }

            if (t === 'My bookings' || t === 'Bookings') {
                path = prefix + '/bookings';
            }

            if (t === 'Sessions') {
                path = prefix + '/sessions';
            }

            if (t === 'Payments') {
                path = prefix + '/payments';
            }

            if (t === 'Complaints') {
                path = '/admin/complaints';
            }

            if (t === 'Reviews') {
                path = '/admin/reviews';
            }

            if (t === 'Feedback') {
                path = '/owner/reviews';
            }

            if (t === 'Reviews & feedback') {
                path = '/customer/reviews';
            }

            if (path) {

                const result = await get(path);

                setRows(Array.isArray(result) ? result : []);

            }

        } catch (e) {

            console.error('Tab loading failed:', {
                tab: t,
                url: e.config?.url,
                status: e.response?.status,
                response: e.response?.data,
                error: e.message
            });

            setErr(
                e.response?.data?.error ||
                `Unable to load ${t}. Check the backend console.`
            );
        }
    };

    // ==========================================
    // LOCATION
    // ==========================================

    const requestNearbyStations = () => {

        if (!navigator.geolocation) {

            setLocationMessage(
                'Location is not supported by this browser.'
            );

            return;
        }

        setLocationMessage('Requesting your location…');

        navigator.geolocation.getCurrentPosition(

            position => {

                setCustomerLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });

                setLocationMessage(
                    'Nearby stations are sorted by distance.'
                );
            },

            () => {

                setLocationMessage(
                    'Location permission was denied. Showing stations ordered by rating.'
                );
            },

            {
                enableHighAccuracy: true,
                timeout: 10000
            }
        );
    };

    const distanceKm = (a, b) => {

        const rad = x => x * Math.PI / 180;

        const dLat = rad(a.latitude - b.latitude);
        const dLon = rad(a.longitude - b.longitude);

        const x =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(rad(a.latitude)) *
            Math.cos(rad(b.latitude)) *
            Math.sin(dLon / 2) ** 2;

        return 6371 * 2 * Math.atan2(
            Math.sqrt(x),
            Math.sqrt(1 - x)
        );
    };

    const rankedStations = [...stations].sort((a, b) => {

        if (customerLocation) {

            const da = (a.latitude && a.longitude)
                ? distanceKm(customerLocation, {
                    latitude: a.latitude,
                    longitude: a.longitude
                })
                : Infinity;

            const db = (b.latitude && b.longitude)
                ? distanceKm(customerLocation, {
                    latitude: b.latitude,
                    longitude: b.longitude
                })
                : Infinity;

            return da - db;
        }

        return (b.averageRating || 0) - (a.averageRating || 0);
    });

    const nearestAvailable = rankedStations.find(
        s => s.ports?.some(p => p.status === 'AVAILABLE')
    );

    // ==========================================
    // INITIAL DASHBOARD LOADING
    // ==========================================

    useEffect(() => {

        refresh();

    }, []);

    useEffect(() => {

        loadTab(tab);

    }, [tab]);

    // ==========================================
    // COMMON ACTION HANDLER
    // ==========================================

    const act = async (fn, msg) => {

        try {

            await fn();

            setNotice(msg);

            await refresh();

            await loadTab(tab);

        } catch (e) {

            console.error('Action failed:', e);

            setErr(
                e.response?.data?.error ||
                e.message ||
                'Action failed'
            );
        }
    };

    // ==========================================
    // CREATE STATION
    // ==========================================

    const createStation = async (e) => {

        e.preventDefault();

        await act(
            () => api.post('/owner/stations', form),
            'Station submitted for admin approval.'
        );

        setForm({});
    };

    // ==========================================
    // ADD CHARGING PORT
    // ==========================================

    const addPort = async (e) => {

        e.preventDefault();

        await act(
            () =>
                api.post(
                    `/owner/stations/${form.stationId}/ports`,
                    form
                ),
            'Charging port added.'
        );
    };

    // ==========================================
    // BOOK CHARGING SLOT
    // ==========================================

    const book = async (e) => {

        e.preventDefault();

        setErr('');
        setNotice('');

        try {

            const { data } = await api.post(
                '/customer/bookings',
                form
            );

            setPaymentBooking(data);

            setPaymentMethod('UPI');

            setPaymentDetail('');

            setNotice(
                `Booking #${data.id} created. Complete the payment step below.`
            );

            await refresh();

            await loadTab('Stations');

        } catch (e) {

            console.error('Booking failed:', e);

            setErr(
                e.response?.data?.error ||
                'Booking failed.'
            );
        }
    };

    // ==========================================
    // DOWNLOAD PDF INVOICE
    // ==========================================

    const downloadInvoice = async (paymentId) => {

        try {

            const { data } = await api.get(
                `/customer/payments/${paymentId}/invoice`,
                {
                    responseType: 'blob'
                }
            );

            const url = URL.createObjectURL(
                new Blob([data], {
                    type: 'application/pdf'
                })
            );

            const link = document.createElement('a');

            link.href = url;

            link.download = `VoltWay-Invoice-${paymentId}.pdf`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            URL.revokeObjectURL(url);

        } catch (e) {

            console.error('Invoice download failed:', e);

            setErr(
                e.response?.data?.error ||
                'Invoice download failed.'
            );
        }
    };

    // ==========================================
    // COMPLETE BOOKING PAYMENT
    // ==========================================

    const completeBookingPayment = async () => {

        if (!paymentBooking) {
            setErr('Please select a booking first.');
            return;
        }

        // UPI is a non-transactional QR demonstration. No UPI ID is required.
        // Card validation remains local and uses demo-only values.
        if (paymentMethod === 'CARD' && paymentDetail.trim() &&
            !/^\d{12,19}$/.test(paymentDetail.replace(/\s/g, ''))) {
            setErr('Enter a valid 12–19 digit demo card number, or leave it blank.');
            return;
        }

        setPaymentBusy(true);

        setErr('');

        try {

            const { data } = await api.post(
                `/customer/bookings/${paymentBooking.id}/pay`,
                {
                    method: paymentMethod
                }
            );

            setNotice(
                paymentMethod === 'CASH'
                    ? `Booking #${paymentBooking.id} confirmed. Cash payment is due at the station.`
                    : `Payment successful (demo). Transaction ${data.reference || data.id}.`
            );

            // Download invoice when backend returns a payment ID
            if (data.id && (data.paymentStatus || data.status) === 'SUCCESS') {

                await downloadInvoice(data.id);

            }

            setPaymentBooking(null);

            setPaymentDetail('');

            await refresh();

            await loadTab('My bookings');

        } catch (e) {

            console.error('Payment failed:', {
                url: e.config?.url,
                status: e.response?.status,
                response: e.response?.data,
                error: e.message
            });

            setErr(
                e.response?.data?.error ||
                `Payment request failed${e.response?.status ? ` (HTTP ${e.response.status})` : ''}. Check the Spring Boot console for the exact cause.`
            );

        } finally {

            setPaymentBusy(false);
        }
    };

    // ==========================================
    // START SESSION
    // ==========================================

    const start = async (id) => {

        await act(
            () =>
                api.post(`/customer/bookings/${id}/start`),
            'Charging session started (simulation).'
        );
    };

    // ==========================================
    // END SESSION
    // ==========================================

    const end = async (id) => {

        await act(
            () =>
                api.post(`/customer/sessions/${id}/end`),
            'Session ended. Final cost calculated.'
        );
    };

    // ==========================================
    // SESSION PAYMENT
    // ==========================================

    const pay = async (id) => {

        await act(
            () =>
                api.post(
                    `/customer/sessions/${id}/pay`,
                    {
                        method: form.method || 'UPI'
                    }
                ),
            'Simulated payment successful.'
        );
    };

    // ==========================================
    // ADMIN APPROVAL
    // ==========================================

    const approve = async (id, status) => {

        await act(
            () =>
                api.patch(
                    `/admin/stations/${id}/status`,
                    { status }
                ),
            `Station ${status.toLowerCase()}.`
        );
    };

    // ==========================================
    // ACTIVATE / SUSPEND USER
    // ==========================================

    const toggleUser = async (u) => {

        await act(
            () =>
                api.patch(
                    `/admin/users/${u.id}/active`,
                    {
                        active: !u.active
                    }
                ),
            `User ${u.active ? 'suspended' : 'activated'}.`
        );
    };

    // ==========================================
    // TABLE COLUMNS
    // ==========================================

    const cols = rows.length
        ? Object.keys(rows[0])
            .filter(
                k => !['ports', 'description'].includes(k)
            )
            .map(k => ({
                key: k,
                label: k.replace(/([A-Z])/g, ' $1')
            }))
        : [];

    const title =
        role === 'ADMIN'
            ? 'Platform overview'
            : role === 'OWNER'
                ? 'Owner workspace'
                : 'Your charging activity';

    // ==========================================
    // RENDER
    // ==========================================

    return (

        <>
            <Navbar />

            <div className="dashboard-layout">

                {/* SIDEBAR */}

                <aside className="sidebar">

                    <div className="side-user">

                        <div className="avatar">
                            {user?.name?.[0] || 'V'}
                        </div>

                        <div>
                            <b>{user?.name}</b>
                            <small>{role.toLowerCase()} account</small>
                        </div>

                    </div>

                    <div className="side-label">
                        WORKSPACE
                    </div>

                    {menus.map((m, i) => (

                        <button
                            key={m}
                            className={`side-link ${tab === m ? 'selected' : ''}`}
                            onClick={() => setTab(m)}
                        >

                            {[
                                <LayoutDashboard key="dashboard" />,
                                <Building2 key="building" />,
                                <CalendarDays key="calendar" />,
                                <Activity key="activity" />,
                                <Wallet key="wallet" />,
                                <Users key="users" />,
                                <MessageSquare key="message" />
                            ][i % 7]}

                            {m}

                        </button>

                    ))}

                    <div className="side-bottom">

                        <span className="side-label">
                            SYSTEM STATUS
                        </span>

                        <div className="system-status">
                            <span className="live-dot"></span>
                            API connected when online
                        </div>

                    </div>

                </aside>

                {/* MAIN CONTENT */}

                <main className="dash-main">

                    <div className="dash-header">

                        <div>

                            <span className="eyebrow">
                                {role} WORKSPACE
                            </span>

                            <h1>
                                {tab === 'Overview' ? title : tab}
                            </h1>

                            <p className="muted">
                                Welcome back, {user?.name?.split(' ')[0]}.
                                Here's what's happening.
                            </p>

                        </div>

                        <button
                            className="btn btn-outline"
                            onClick={() => {
                                refresh();
                                loadTab(tab);
                            }}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                    </div>

                    {/* NOTIFICATIONS */}

                    {err && (
                        <div className="notice error">
                            {err}
                        </div>
                    )}

                    {notice && (
                        <div
                            className="notice success"
                            onClick={() => setNotice('')}
                        >
                            {notice} ×
                        </div>
                    )}

                    {loading && (
                        <div className="loading-line">
                            Refreshing live data…
                        </div>
                    )}

                    {/* OVERVIEW */}

                    {tab === 'Overview' && (

                        <>

                            <div className="stats-grid">

                                {(
                                    role === 'ADMIN'

                                        ? [
                                            ['Customers', stats.customers, Users],
                                            ['Station owners', stats.owners, Building2],
                                            ['Stations', stats.stations, PlugZap],
                                            ['Charging sessions', stats.sessions, Activity],
                                            ['Bookings', stats.bookings, CalendarDays],
                                            ['Payments', stats.payments, Receipt],
                                            ['Payment volume', `₹${Number(stats.revenue || 0).toFixed(2)}`, Wallet],
                                            ['Platform commission', `₹${Number(stats.platformCommission || 0).toFixed(2)}`, ChartNoAxesCombined],
                                            ['Owner earnings', `₹${Number(stats.ownerEarnings || 0).toFixed(2)}`, Wallet]
                                        ]

                                        : role === 'OWNER'

                                            ? [
                                                ['My stations', stats.stations, Building2],
                                                ['Transactions', stats.payments, Receipt],
                                                ['Gross revenue', `₹${Number(stats.grossRevenue || 0).toFixed(2)}`, Wallet],
                                                ['Estimated net income', `₹${Number(stats.estimatedNetIncome || 0).toFixed(2)}`, ChartNoAxesCombined]
                                            ]

                                            : [
                                                ['Bookings', stats.bookings, CalendarDays],
                                                ['Sessions', stats.sessions, Activity],
                                                ['Payments', stats.payments, Receipt],
                                                ['Total spent', `₹${Number(stats.totalSpent || 0).toFixed(2)}`, Wallet]
                                            ]

                                ).map(([l, v, I]) => (

                                    <StatCard
                                        key={l}
                                        label={l}
                                        value={v ?? '—'}
                                        icon={I}
                                    />

                                ))}

                            </div>

                            {/* ADMIN REVENUE CHART */}

                            {role === 'ADMIN' && (

                                <section className="panel revenue-panel">

                                    <div className="panel-heading">

                                        <div>
                                            <h3>Revenue trend</h3>

                                            <p className="muted">
                                                Successful simulated payments · last 12 months
                                            </p>
                                        </div>

                                        <span className="soft-tag">
                                            INR
                                        </span>

                                    </div>

                                    <div className="bar-chart">

                                        {monthly.map(m => (

                                            <div
                                                className="bar-row"
                                                key={m.month}
                                            >

                                                <span>{m.month}</span>

                                                <div className="bar-track">

                                                    <i
                                                        style={{
                                                            width: `${
                                                                Math.max(
                                                                    0,
                                                                    Number(m.revenue) /
                                                                    Math.max(
                                                                        1,
                                                                        ...monthly.map(
                                                                            x => Number(x.revenue)
                                                                        )
                                                                    ) * 100
                                                                )
                                                            }%`
                                                        }}
                                                    />

                                                </div>

                                                <b>
                                                    ₹{Number(m.revenue).toFixed(0)}
                                                </b>

                                            </div>

                                        ))}

                                    </div>

                                </section>

                            )}

                            {/* WELCOME AND QUICK ACTIONS */}

                            <div className="content-grid">

                                <section className="panel welcome-panel">

                                    <span className="eyebrow">
                                        YOUR NEXT CHARGE
                                    </span>

                                    <h2>
                                        {role === 'CUSTOMER'
                                            ? 'Ready for the road?'
                                            : 'Keep your network moving.'}
                                    </h2>

                                    <p>
                                        {role === 'CUSTOMER'
                                            ? 'Browse active charging locations and reserve an available port for your next trip.'
                                            : 'Manage your charging network and review the latest activity.'}
                                    </p>

                                    <button
                                        className="btn btn-primary"
                                        onClick={() =>
                                            setTab(
                                                role === 'CUSTOMER'
                                                    ? 'Stations'
                                                    : role === 'OWNER'
                                                        ? 'My stations'
                                                        : 'Stations'
                                            )
                                        }
                                    >
                                        {role === 'CUSTOMER'
                                            ? 'Find a station'
                                            : 'Manage stations'}

                                        <span>↗</span>
                                    </button>

                                </section>

                                <section className="panel activity-panel">

                                    <div className="panel-heading">

                                        <h3>Quick actions</h3>

                                        <span className="soft-tag">
                                            SHORTCUTS
                                        </span>

                                    </div>

                                    {(
                                        role === 'ADMIN'
                                            ? ['Review stations', 'Manage users', 'View payments']
                                            : role === 'OWNER'
                                                ? ['Add a station', 'Manage ports', 'View bookings']
                                                : ['Book a charging slot', 'Track a session', 'View receipts']

                                    ).map((a, i) => (

                                        <button
                                            className="quick-action"
                                            key={a}
                                            onClick={() =>
                                                setTab(
                                                    role === 'ADMIN'
                                                        ? ['Stations', 'Users', 'Payments'][i]
                                                        : role === 'OWNER'
                                                            ? ['My stations', 'My stations', 'Bookings'][i]
                                                            : ['Stations', 'Sessions', 'Payments'][i]
                                                )
                                            }
                                        >

                                            <span>{a}</span>
                                            <span>↗</span>

                                        </button>

                                    ))}

                                </section>

                            </div>

                        </>

                    )}

                    {/* OWNER STATIONS */}

                    {role === 'OWNER' && tab === 'My stations' && (

                        <div className="content-grid owner-forms">

                            <section className="panel">

                                <h3>Submit a charging station</h3>

                                <p className="muted">
                                    New stations remain pending until an administrator approves them.
                                </p>

                                <form
                                    className="form-stack compact"
                                    onSubmit={createStation}
                                >

                                    {[
                                        ['name', 'Station name'],
                                        ['address', 'Street address'],
                                        ['city', 'City'],
                                        ['state', 'State'],
                                        ['postalCode', 'Postal code'],
                                        ['pricePerKwh', 'Price per kWh'],
                                        ['operatingHours', 'Operating hours'],
                                        ['description', 'Description']
                                    ].map(([k, l]) => (

                                        <label key={k}>

                                            {l}

                                            <input
                                                required={[
                                                    'name',
                                                    'address',
                                                    'pricePerKwh'
                                                ].includes(k)}
                                                value={form[k] || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        [k]: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                    ))}

                                    <button className="btn btn-primary">
                                        Submit station
                                    </button>

                                </form>

                            </section>

                            <section className="panel">

                                <h3>Add a charging port</h3>

                                <form
                                    className="form-stack compact"
                                    onSubmit={addPort}
                                >

                                    <label>
                                        Station

                                        <select
                                            required
                                            value={form.stationId || ''}
                                            onChange={e =>
                                                setForm({
                                                    ...form,
                                                    stationId: e.target.value
                                                })
                                            }
                                        >

                                            <option value="">
                                                Select your station
                                            </option>

                                            {stations.map(s => (

                                                <option
                                                    value={s.id}
                                                    key={s.id}
                                                >
                                                    {s.name}
                                                </option>

                                            ))}

                                        </select>

                                    </label>

                                    {[
                                        ['portNumber', 'Port identifier'],
                                        ['chargerType', 'Charger type (AC/DC)'],
                                        ['connectorType', 'Connector type'],
                                        ['capacityKw', 'Capacity (kW)']
                                    ].map(([k, l]) => (

                                        <label key={k}>

                                            {l}

                                            <input
                                                required
                                                value={form[k] || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        [k]: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                    ))}

                                    <button className="btn btn-primary">
                                        Add port
                                    </button>

                                </form>

                            </section>

                            <section className="panel">

                                <h3>Your submitted stations</h3>

                                <DataTable
                                    columns={[
                                        { key: 'name', label: 'Station' },
                                        { key: 'city', label: 'City' },
                                        { key: 'status', label: 'Approval status' },
                                        { key: 'pricePerKwh', label: '₹ / kWh' }
                                    ]}
                                    rows={stations}
                                />

                                <div className="port-management">

                                    {stations.flatMap(st =>
                                        (st.ports || []).map(port => (

                                            <label key={port.id}>

                                                {st.name} · {port.portNumber}

                                                <select
                                                    value={port.status}
                                                    onChange={e =>
                                                        act(
                                                            () =>
                                                                api.patch(
                                                                    `/owner/ports/${port.id}/status`,
                                                                    {
                                                                        status: e.target.value
                                                                    }
                                                                ),
                                                            'Port status updated.'
                                                        )
                                                    }
                                                >

                                                    <option>AVAILABLE</option>
                                                    <option>OUT_OF_SERVICE</option>

                                                </select>

                                            </label>

                                        ))
                                    )}

                                </div>

                            </section>

                        </div>

                    )}

                    {/* CUSTOMER STATIONS AND BOOKING */}

                    {role === 'CUSTOMER' && tab === 'Stations' && (

                        <>

                            <div className="panel booking-panel">

                                <div className="panel-heading">

                                    <div>
                                        <h3>Find chargers near you</h3>

                                        <p className="muted">
                                            Share your location to sort stations by distance and identify the closest station with an available port.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-outline"
                                        onClick={requestNearbyStations}
                                    >
                                        <MapPin size={16} />
                                        Use my location
                                    </button>

                                </div>

                                {locationMessage && (
                                    <p className="location-message">
                                        {locationMessage}
                                    </p>
                                )}

                                {customerLocation && nearestAvailable && (
                                    <p className="nearest-recommendation">
                                        <strong>
                                            Nearest station with an available port:
                                        </strong>

                                        {' '}{nearestAvailable.name} · {
                                            distanceKm(
                                                customerLocation,
                                                {
                                                    latitude: nearestAvailable.latitude,
                                                    longitude: nearestAvailable.longitude
                                                }
                                            ).toFixed(1)
                                        } km away.

                                        {
                                            rankedStations[0]?.id !== nearestAvailable.id
                                                ? ' A closer station has no available ports, so this is the next closest option.'
                                                : ''
                                        }
                                    </p>
                                )}

                                <div>

                                    <h3>Reserve a charging port</h3>

                                    <p className="muted">
                                        Choose a station port and a future start time.
                                    </p>

                                </div>

                                <form
                                    className="booking-form"
                                    onSubmit={book}
                                >

                                    <label>
                                        Station

                                        <select
                                            required
                                            value={form.stationId || ''}
                                            onChange={e => {

                                                setForm({
                                                    ...form,
                                                    stationId: e.target.value,
                                                    portId: ''
                                                });

                                            }}
                                        >

                                            <option value="">
                                                Select station
                                            </option>

                                            {rankedStations.map(s => (

                                                <option
                                                    key={s.id}
                                                    value={s.id}
                                                >
                                                    {s.name} · {s.city}
                                                </option>

                                            ))}

                                        </select>

                                    </label>

                                    <label>
                                        Port

                                        <select
                                            required
                                            value={form.portId || ''}
                                            onChange={e =>
                                                setForm({
                                                    ...form,
                                                    portId: e.target.value
                                                })
                                            }
                                        >

                                            <option value="">
                                                Select available port
                                            </option>

                                            {stations
                                                .find(
                                                    s =>
                                                        String(s.id) ===
                                                        String(form.stationId)
                                                )
                                                ?.ports
                                                ?.filter(
                                                    p => p.status === 'AVAILABLE'
                                                )
                                                .map(p => (

                                                    <option
                                                        key={p.id}
                                                        value={p.id}
                                                    >
                                                        {p.portNumber} · {p.connectorType} · {p.capacityKw} kW
                                                    </option>

                                                ))}

                                        </select>

                                    </label>

                                    <label>
                                        Start date & time

                                        <input
                                            type="datetime-local"
                                            required
                                            value={form.startTime || ''}
                                            onChange={e =>
                                                setForm({
                                                    ...form,
                                                    startTime: e.target.value
                                                })
                                            }
                                        />

                                    </label>

                                    <label>
                                        Duration (minutes)

                                        <input
                                            type="number"
                                            min="15"
                                            max="720"
                                            required
                                            value={form.durationMinutes || 60}
                                            onChange={e =>
                                                setForm({
                                                    ...form,
                                                    durationMinutes: e.target.value
                                                })
                                            }
                                        />

                                    </label>

                                    <button className="btn btn-primary">
                                        Confirm booking
                                    </button>

                                </form>

                            </div>

                            <div className="station-grid dashboard-stations">

                                {rankedStations.map(s => (

                                    <article
                                        className="station-card"
                                        key={s.id}
                                    >

                                        <div className="station-card-top">

                                            <span className="station-mark">
                                                <PlugZap />
                                            </span>

                                            <span className="status-pill">
                                                {s.status}
                                            </span>

                                        </div>

                                        <h3>{s.name}</h3>

                                        <p className="station-address">
                                            <MapPin size={15} />
                                            {s.address}, {s.city}
                                        </p>

                                        <div className="station-meta">

                                            <span>
                                                <Star size={14} />
                                                {(s.averageRating || 0).toFixed(1)}
                                                {' '}({s.reviewCount || 0})
                                            </span>

                                            <span>
                                                {s.ports?.filter(
                                                    p => p.status === 'AVAILABLE'
                                                ).length || 0}
                                                {' '}available / {s.ports?.length || 0} ports
                                            </span>

                                            <span>
                                                ₹{s.pricePerKwh}/kWh
                                            </span>

                                            {customerLocation && s.latitude && s.longitude && (
                                                <span>
                                                    {distanceKm(
                                                        customerLocation,
                                                        {
                                                            latitude: s.latitude,
                                                            longitude: s.longitude
                                                        }
                                                    ).toFixed(1)} km away
                                                </span>
                                            )}

                                        </div>

                                        <div className="port-inventory">

                                            <strong>Charger ports</strong>

                                            {(s.ports || []).map(port => (

                                                <span key={port.id}>

                                                    <b>{port.portNumber}</b>
                                                    {' '}· {port.connectorType}
                                                    {' '}· {port.capacityKw} kW

                                                    <em className={`port-state ${port.status.toLowerCase()}`}>
                                                        {port.status.replace('_', ' ')}
                                                    </em>

                                                </span>

                                            ))}

                                        </div>

                                    </article>

                                ))}

                            </div>

                        </>

                    )}

                    {/* CUSTOMER PROFILE AND VEHICLES */}

                    {role === 'CUSTOMER' &&
                        tab === 'Profile & vehicles' && (

                            <div className="content-grid">

                                <section className="panel">

                                    <h3>Personal details</h3>

                                    <form
                                        className="form-stack compact"
                                        onSubmit={async e => {

                                            e.preventDefault();

                                            await act(
                                                () =>
                                                    api.put(
                                                        '/customer/profile',
                                                        profile
                                                    ),
                                                'Profile updated.'
                                            );

                                        }}
                                    >

                                        <label>
                                            Name

                                            <input
                                                required
                                                value={profile.name || ''}
                                                onChange={e =>
                                                    setProfile({
                                                        ...profile,
                                                        name: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <label>
                                            Phone

                                            <input
                                                value={profile.phone || ''}
                                                onChange={e =>
                                                    setProfile({
                                                        ...profile,
                                                        phone: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <label>
                                            Email

                                            <input
                                                disabled
                                                value={profile.email || ''}
                                            />

                                        </label>

                                        <button className="btn btn-primary">
                                            Save profile
                                        </button>

                                    </form>

                                </section>

                                <section className="panel">

                                    <h3>Add a vehicle</h3>

                                    <form
                                        className="form-stack compact"
                                        onSubmit={async e => {

                                            e.preventDefault();

                                            try {

                                                await api.post(
                                                    '/customer/vehicles',
                                                    form
                                                );

                                                setVehicles(
                                                    await get('/customer/vehicles')
                                                );

                                                setNotice('Vehicle added.');

                                                setForm({});

                                            } catch (x) {

                                                console.error('Vehicle creation failed:', x);

                                                setErr(
                                                    x.response?.data?.error ||
                                                    'Could not add vehicle.'
                                                );

                                            }

                                        }}
                                    >

                                        <label>
                                            Make / model

                                            <input
                                                required
                                                value={form.makeModel || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        makeModel: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <label>
                                            Registration number

                                            <input
                                                value={form.registrationNumber || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        registrationNumber: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <label>
                                            Battery capacity (kWh)

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.1"
                                                value={form.batteryCapacityKwh || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        batteryCapacityKwh: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <button className="btn btn-primary">
                                            Add vehicle
                                        </button>

                                    </form>

                                    <div className="vehicle-list">

                                        {vehicles.map(v => (

                                            <div key={v.id}>

                                                <b>{v.makeModel}</b>

                                                <small>
                                                    {v.registrationNumber} · {v.batteryCapacityKwh} kWh
                                                </small>

                                            </div>

                                        ))}

                                    </div>

                                </section>

                            </div>

                        )}

                    {/* CUSTOMER REVIEWS AND COMPLAINTS */}

                    {role === 'CUSTOMER' &&
                        tab === 'Reviews & feedback' && (

                            <div className="content-grid">

                                <section className="panel">

                                    <h3>Share station feedback</h3>

                                    <form
                                        className="form-stack compact"
                                        onSubmit={async e => {

                                            e.preventDefault();

                                            await act(
                                                () =>
                                                    api.post(
                                                        '/customer/reviews',
                                                        form
                                                    ),
                                                'Review submitted.'
                                            );

                                        }}
                                    >

                                        <label>
                                            Station ID

                                            <input
                                                required
                                                value={form.stationId || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        stationId: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <label>
                                            Rating (1–5)

                                            <select
                                                value={form.rating || 5}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        rating: e.target.value
                                                    })
                                                }
                                            >

                                                {[5, 4, 3, 2, 1].map(n => (

                                                    <option key={n}>
                                                        {n}
                                                    </option>

                                                ))}

                                            </select>

                                        </label>

                                        <label>
                                            Review

                                            <textarea
                                                rows="3"
                                                value={form.comment || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        comment: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <button className="btn btn-primary">
                                            Submit review
                                        </button>

                                    </form>

                                </section>

                                <section className="panel">

                                    <h3>Submit a complaint</h3>

                                    <form
                                        className="form-stack compact"
                                        onSubmit={async e => {

                                            e.preventDefault();

                                            await act(
                                                () =>
                                                    api.post(
                                                        '/customer/complaints',
                                                        form
                                                    ),
                                                'Complaint submitted.'
                                            );

                                        }}
                                    >

                                        <label>
                                            Station ID (optional)

                                            <input
                                                value={form.stationId || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        stationId: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <label>
                                            Describe the issue

                                            <textarea
                                                required
                                                rows="5"
                                                value={form.message || ''}
                                                onChange={e =>
                                                    setForm({
                                                        ...form,
                                                        message: e.target.value
                                                    })
                                                }
                                            />

                                        </label>

                                        <button className="btn btn-primary">
                                            Submit complaint
                                        </button>

                                    </form>

                                </section>

                            </div>

                        )}

                    {/* TABLE SECTIONS */}

                    {tab !== 'Overview' &&
                        !(role === 'OWNER' && tab === 'My stations') &&
                        !(role === 'CUSTOMER' && tab === 'Stations') &&
                        !(role === 'CUSTOMER' && tab === 'Profile & vehicles') && (

                            <section className="panel table-panel">

                                <div className="panel-heading">

                                    <div>

                                        <h3>{tab}</h3>

                                        <p className="muted">
                                            Records retrieved from your VoltWay database.
                                        </p>

                                    </div>

                                </div>

                                <DataTable
                                    columns={cols}
                                    rows={rows.map(r => ({
                                        ...r,
                                        actions: undefined
                                    }))}
                                />

                                {/* ADMIN STATION APPROVAL */}

                                {role === 'ADMIN' &&
                                    tab === 'Stations' && (

                                        <div className="row-actions">

                                            {rows
                                                .filter(
                                                    x => x.status === 'PENDING_APPROVAL'
                                                )
                                                .map(x => (

                                                    <span key={x.id}>

                                                        {x.name}

                                                        <button
                                                            className="mini-btn"
                                                            onClick={() =>
                                                                approve(x.id, 'ACTIVE')
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="mini-btn danger"
                                                            onClick={() =>
                                                                approve(x.id, 'REJECTED')
                                                            }
                                                        >
                                                            Reject
                                                        </button>

                                                    </span>

                                                ))}

                                        </div>

                                    )}

                                {/* ADMIN USER MANAGEMENT */}

                                {role === 'ADMIN' &&
                                    tab === 'Users' && (

                                        <div className="row-actions">

                                            {rows
                                                .filter(
                                                    x => x.role === 'OWNER'
                                                )
                                                .map(x => (

                                                    <span key={x.id}>

                                                        {x.name} ({x.email})

                                                        <button
                                                            className="mini-btn"
                                                            onClick={() =>
                                                                toggleUser(x)
                                                            }
                                                        >
                                                            {x.active
                                                                ? 'Suspend'
                                                                : 'Activate'}
                                                        </button>

                                                    </span>

                                                ))}

                                        </div>

                                    )}

                                {/* ADMIN COMPLAINTS */}

                                {role === 'ADMIN' &&
                                    tab === 'Complaints' && (

                                        <div className="row-actions">

                                            {rows
                                                .filter(
                                                    x => x.status === 'OPEN'
                                                )
                                                .map(x => (

                                                    <span key={x.id}>

                                                        Complaint #{x.id}

                                                        <button
                                                            className="mini-btn"
                                                            onClick={() =>
                                                                act(
                                                                    () =>
                                                                        api.patch(
                                                                            `/admin/complaints/${x.id}`,
                                                                            {
                                                                                status: 'RESOLVED'
                                                                            }
                                                                        ),
                                                                    'Complaint marked resolved.'
                                                                )
                                                            }
                                                        >
                                                            Mark resolved
                                                        </button>

                                                    </span>

                                                ))}

                                        </div>

                                    )}

                                {/* ADMIN REVIEW MODERATION */}

                                {role === 'ADMIN' &&
                                    tab === 'Reviews' && (

                                        <div className="row-actions">

                                            {rows.map(x => (

                                                <span key={x.id}>

                                                    Review #{x.id} · {x.visible
                                                        ? 'Visible'
                                                        : 'Hidden'}

                                                    <button
                                                        className="mini-btn"
                                                        onClick={() =>
                                                            act(
                                                                () =>
                                                                    api.patch(
                                                                        `/admin/reviews/${x.id}/visibility`,
                                                                        {
                                                                            visible: !x.visible
                                                                        }
                                                                    ),
                                                                'Review moderation updated.'
                                                            )
                                                        }
                                                    >
                                                        {x.visible ? 'Hide' : 'Show'}
                                                    </button>

                                                </span>

                                            ))}

                                        </div>

                                    )}

                                {/* CUSTOMER BOOKINGS */}

                                {role === 'CUSTOMER' &&
                                    tab === 'My bookings' && (

                                        <div className="row-actions">

                                            {rows
                                                .filter(
                                                    x => x.status === 'CONFIRMED'
                                                )
                                                .map(x => (

                                                    <span key={x.id}>

                                                        Booking #{x.id}
                                                        {' '}· ₹{Number(x.estimatedCost || 0).toFixed(2)}
                                                        {' '}· {x.paymentStatus || 'UNPAID'}

                                                        {x.paymentId && (
                                                            <button
                                                                className="mini-btn"
                                                                onClick={() =>
                                                                    downloadInvoice(x.paymentId)
                                                                }
                                                            >
                                                                Download bill (PDF)
                                                            </button>
                                                        )}

                                                        {!x.paymentId && (
                                                            <button
                                                                className="mini-btn"
                                                                onClick={() =>
                                                                    setPaymentBooking({
                                                                        id: x.id,
                                                                        estimatedCost: x.estimatedCost
                                                                    })
                                                                }
                                                            >
                                                                Pay now
                                                            </button>
                                                        )}

                                                        <button
                                                            className="mini-btn"
                                                            onClick={() =>
                                                                start(x.id)
                                                            }
                                                        >
                                                            Start session
                                                        </button>

                                                        <button
                                                            className="mini-btn danger"
                                                            onClick={() =>
                                                                act(
                                                                    () =>
                                                                        api.post(
                                                                            `/customer/bookings/${x.id}/cancel`
                                                                        ),
                                                                    'Booking cancelled.'
                                                                )
                                                            }
                                                        >
                                                            Cancel booking
                                                        </button>

                                                    </span>

                                                ))}

                                        </div>

                                    )}

                                {/* CUSTOMER SESSIONS */}

                                {role === 'CUSTOMER' &&
                                    tab === 'Sessions' && (

                                        <div className="row-actions">

                                            {rows
                                                .filter(
                                                    x => x.status === 'ACTIVE'
                                                )
                                                .map(x => (

                                                    <span key={x.id}>

                                                        Session #{x.id}

                                                        <button
                                                            className="mini-btn"
                                                            onClick={() =>
                                                                end(x.id)
                                                            }
                                                        >
                                                            End session
                                                        </button>

                                                    </span>

                                                ))}

                                            {rows
                                                .filter(
                                                    x =>
                                                        x.status === 'COMPLETED' &&
                                                        !x.paid
                                                )
                                                .map(x => (

                                                    <span key={x.id}>

                                                        Session #{x.id} · ₹{x.cost}

                                                        <button
                                                            className="mini-btn"
                                                            onClick={() =>
                                                                pay(x.id)
                                                            }
                                                        >
                                                            Pay now
                                                        </button>

                                                    </span>

                                                ))}

                                        </div>

                                    )}

                            </section>

                        )}

                    {/* =====================================
                        PAYMENT MODAL
                    ===================================== */}

                    {paymentBooking && (

                        <div className="payment-overlay">

                            <section className="panel payment-modal">

                                <div className="panel-heading">

                                    <div>

                                        <h3>
                                            Secure payment · VoltWay
                                        </h3>

                                        <p className="muted">
                                            Demo checkout inspired by Razorpay.
                                            No real money is charged.
                                        </p>

                                    </div>

                                    <button
                                        type="button"
                                        className="mini-btn"
                                        onClick={() => {
                                            if (!paymentBusy) {
                                                setPaymentBooking(null);
                                                setPaymentDetail('');
                                                setErr('');
                                            }
                                        }}
                                        disabled={paymentBusy}
                                    >
                                        Close
                                    </button>

                                </div>

                                <div className="payment-total">

                                    <span>
                                        Booking #{paymentBooking.id} · Estimated bill
                                    </span>

                                    <strong>
                                        ₹{Number(paymentBooking.estimatedCost || 0).toFixed(2)}
                                    </strong>

                                </div>

                                <div className="payment-methods">

                                    {['UPI', 'CARD', 'CASH'].map(method => (

                                        <button
                                            type="button"
                                            key={method}
                                            className={`payment-method ${paymentMethod === method ? 'selected' : ''}`}
                                            onClick={() => {
                                                setPaymentMethod(method);
                                                setPaymentDetail('');
                                                setErr('');
                                            }}
                                        >

                                            {method === 'UPI'
                                                ? '◉ UPI'
                                                : method === 'CARD'
                                                    ? '▣ Debit / Credit Card'
                                                    : '₹ Cash at station'}

                                        </button>

                                    ))}

                                </div>

                                {paymentMethod === 'UPI' && (

                                    <div className="demo-upi-qr">
                                        <div className="demo-upi-qr__copy">
                                            <strong>Scan to simulate UPI payment</strong>
                                            <span>Open your phone camera and scan this demo QR.</span>
                                        </div>
                                        <img
                                            src="/demo-upi-qr.png"
                                            alt="Demo-only QR code. It does not initiate a real UPI payment."
                                            className="demo-upi-qr__image"
                                        />
                                        <p className="muted">
                                            This is a non-transactional demo QR for your academic project.
                                            It does not contain a real UPI payment address and cannot transfer money.
                                            Press the button below to simulate payment.
                                        </p>
                                    </div>

                                )}

                                {paymentMethod === 'CARD' && (

                                    <>

                                        <label>
                                            Card number

                                            <input
                                                inputMode="numeric"
                                                maxLength="19"
                                                placeholder="4111 1111 1111 1111 (demo)"
                                                value={paymentDetail}
                                                onChange={e =>
                                                    setPaymentDetail(
                                                        e.target.value
                                                            .replace(/\D/g, '')
                                                            .slice(0, 19)
                                                    )
                                                }
                                            />

                                        </label>

                                        <p className="muted">
                                            Use any 12–19 digit demo number.
                                            No card details are stored or sent
                                            to a real payment gateway.
                                        </p>

                                    </>

                                )}

                                {paymentMethod === 'CASH' && (

                                    <p className="muted">
                                        Choose cash to reserve now and pay
                                        the station operator when you arrive.
                                        Your bill will show PAYMENT DUE.
                                    </p>

                                )}

                                <div className="razorpay-demo">

                                    <strong>
                                        Razorpay-style demo checkout
                                    </strong>

                                    <span>
                                        VoltWay · Test Mode · Simulated transaction
                                    </span>

                                    <small>
                                        <ShieldCheck size={13} />
                                        Demo environment only
                                    </small>

                                </div>

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={paymentBusy}
                                    onClick={completeBookingPayment}
                                >

                                    {paymentBusy
                                        ? 'Processing…'
                                        : paymentMethod === 'CASH'
                                            ? 'Confirm cash payment option'
                                            : `Simulate payment · ₹${Number(paymentBooking.estimatedCost || 0).toFixed(2)}`}

                                </button>

                            </section>

                        </div>

                    )}

                    {/* DISCLAIMER */}

                    <div className="disclaimer">

                        <ShieldCheck size={16} />

                        Academic demonstration: charging energy and payment
                        processing are simulated. No physical charger or
                        payment provider is connected.

                    </div>

                </main>

            </div>

        </>

    );

}
