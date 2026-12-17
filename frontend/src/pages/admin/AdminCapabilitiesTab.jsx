import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';

export default function AdminCapabilitiesTab() {
  const [capabilities, setCapabilities] = useState([]);
  const [contractModels, setContractModels] = useState([]);
  const [resources, setResources] = useState([]);
  const [references, setReferences] = useState([]);

  const [newCap, setNewCap] = useState({
    title: '',
    category: 'Field Execution',
    summary: '',
    specifications: '',
    coverage_notes: '',
    is_published: true,
  });

  const [newRes, setNewRes] = useState({
    name: '',
    resource_type: 'machinery',
    ownership_status: 'project_mobilized',
    availability_status: 'on_mobilization',
    quantity_or_capacity: '',
    notes: '',
    is_published: true,
  });

  const [newRef, setNewRef] = useState({
    client_name: '',
    project_title: '',
    location: '',
    work_scope: '',
    reference_note: '',
    is_published: false,
  });

  const load = async () => {
    const [c, m, r, refs] = await Promise.all([
      api.getAdminCapabilities(),
      api.getAdminContractModels(),
      api.getAdminResources(),
      api.getAdminClientReferences(),
    ]);
    setCapabilities(c);
    setContractModels(m);
    setResources(r);
    setReferences(refs);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleCapability = async (cap) => {
    const updated = await api.updateCapability(cap.id, { is_published: !cap.is_published });
    setCapabilities((prev) => prev.map((c) => (c.id === cap.id ? updated : c)));
  };

  const addCapability = async (e) => {
    e.preventDefault();
    await api.createCapability(newCap);
    setNewCap({
      title: '',
      category: 'Field Execution',
      summary: '',
      specifications: '',
      coverage_notes: '',
      is_published: true,
    });
    await load();
  };

  const deleteCapability = async (id) => {
    if (!window.confirm('Delete this capability?')) return;
    await api.deleteCapability(id);
    setCapabilities((prev) => prev.filter((c) => c.id !== id));
  };

  const toggleContractModel = async (cm) => {
    const updated = await api.updateContractModel(cm.id, { is_published: !cm.is_published });
    setContractModels((prev) => prev.map((m) => (m.id === cm.id ? updated : m)));
  };

  const addResource = async (e) => {
    e.preventDefault();
    await api.createResource(newRes);
    setNewRes({
      name: '',
      resource_type: 'machinery',
      ownership_status: 'project_mobilized',
      availability_status: 'on_mobilization',
      quantity_or_capacity: '',
      notes: '',
      is_published: true,
    });
    await load();
  };

  const updateResourceField = async (res, patch) => {
    const updated = await api.updateResource(res.id, patch);
    setResources((prev) => prev.map((r) => (r.id === res.id ? updated : r)));
  };

  const deleteResource = async (id) => {
    if (!window.confirm('Delete this resource entry?')) return;
    await api.deleteResource(id);
    setResources((prev) => prev.filter((r) => r.id !== id));
  };

  const addReference = async (e) => {
    e.preventDefault();
    await api.createClientReference(newRef);
    setNewRef({
      client_name: '',
      project_title: '',
      location: '',
      work_scope: '',
      reference_note: '',
      is_published: false,
    });
    await load();
  };

  const toggleReference = async (ref) => {
    const updated = await api.updateClientReference(ref.id, {
      is_published: !ref.is_published,
    });
    setReferences((prev) => prev.map((r) => (r.id === ref.id ? updated : r)));
  };

  const deleteReference = async (id) => {
    if (!window.confirm('Delete this client reference?')) return;
    await api.deleteClientReference(id);
    setReferences((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Contracting Models */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Contracting Models (Publish Only Models Offered)
          </h2>
          <p className="text-xs text-slate-500">
            Toggle which contracting models appear publicly on Execution Capabilities and
            Tender forms.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {contractModels.map((cm) => (
            <div
              key={cm.id}
              className="border border-slate-200 rounded-sm p-4 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-heading font-bold text-sm text-[#0B1F3A]">{cm.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{cm.ideal_for}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleContractModel(cm)}
                className={`px-3 py-1.5 text-xs font-bold rounded-sm cursor-pointer shrink-0 ${
                  cm.is_published
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {cm.is_published ? 'Published' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Plant, Machinery & Manpower */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-5">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Plant, Machinery &amp; Manpower Management
          </h2>
          <p className="text-xs text-slate-500">
            Distinguish strictly between Company-Owned, Hired/Leased, and Provided by
            Principal Contractor.
          </p>
        </div>

        <form
          onSubmit={addResource}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F4F6F8] p-4 rounded-sm border border-slate-200"
        >
          <input
            type="text"
            required
            placeholder="Equipment / Role Name"
            value={newRes.name}
            onChange={(e) => setNewRes({ ...newRes, name: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <select
            value={newRes.resource_type}
            onChange={(e) => setNewRes({ ...newRes, resource_type: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="machinery">Plant &amp; Machinery</option>
            <option value="manpower">Manpower &amp; Supervision</option>
          </select>
          <select
            value={newRes.ownership_status}
            onChange={(e) => setNewRes({ ...newRes, ownership_status: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="company_owned">Company-Owned</option>
            <option value="hired">Hired / Leased</option>
            <option value="principal_contractor">Provided by Principal Contractor</option>
            <option value="project_mobilized">Hired / Project-Mobilized</option>
          </select>
          <select
            value={newRes.availability_status}
            onChange={(e) => setNewRes({ ...newRes, availability_status: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="verified">Verified Available</option>
            <option value="on_mobilization">Mobilized on Work Order</option>
            <option value="subject_to_requirement">Subject to Project Requirement</option>
          </select>
          <input
            type="text"
            placeholder="Verified Quantity / Capacity (optional)"
            value={newRes.quantity_or_capacity}
            onChange={(e) =>
              setNewRes({ ...newRes, quantity_or_capacity: e.target.value })
            }
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Operational Notes"
            value={newRes.notes}
            onChange={(e) => setNewRes({ ...newRes, notes: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Add Machinery / Manpower</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {resources.map((res) => (
            <div
              key={res.id}
              className="border border-slate-200 rounded-sm p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div>
                <p className="font-heading font-bold text-sm text-[#0B1F3A]">{res.name}</p>
                <p className="text-xs text-slate-500">
                  {res.resource_type_display} &bull; {res.notes}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={res.ownership_status}
                  onChange={(e) =>
                    updateResourceField(res, { ownership_status: e.target.value })
                  }
                  className="rounded-sm border border-slate-300 px-2 py-1 text-xs"
                >
                  <option value="company_owned">Company-Owned</option>
                  <option value="hired">Hired / Leased</option>
                  <option value="principal_contractor">Provided by Principal Contractor</option>
                  <option value="project_mobilized">Hired / Project-Mobilized</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    updateResourceField(res, { is_published: !res.is_published })
                  }
                  className={`px-2.5 py-1 text-xs font-bold rounded-sm cursor-pointer ${
                    res.is_published
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {res.is_published ? 'Published' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteResource(res.id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Technical Capabilities */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
          Technical Capabilities Matrix
        </h2>

        <form
          onSubmit={addCapability}
          className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#F4F6F8] p-4 rounded-sm border border-slate-200"
        >
          <input
            type="text"
            required
            placeholder="Capability Title"
            value={newCap.title}
            onChange={(e) => setNewCap({ ...newCap, title: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Category"
            value={newCap.category}
            onChange={(e) => setNewCap({ ...newCap, category: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Execution Summary"
            value={newCap.summary}
            onChange={(e) => setNewCap({ ...newCap, summary: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs md:col-span-2"
          />
          <input
            type="text"
            placeholder="Technical Specifications"
            value={newCap.specifications}
            onChange={(e) => setNewCap({ ...newCap, specifications: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Coverage / Mobilization Notes"
            value={newCap.coverage_notes}
            onChange={(e) => setNewCap({ ...newCap, coverage_notes: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Add Technical Capability</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {capabilities.map((cap) => (
            <div
              key={cap.id}
              className="border border-slate-200 rounded-sm p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-heading font-bold text-sm text-[#0B1F3A]">{cap.title}</p>
                <p className="text-xs text-slate-500">{cap.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCapability(cap)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-sm cursor-pointer ${
                    cap.is_published
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {cap.is_published ? 'Published' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCapability(cap.id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Client References */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Client Reference Management
          </h2>
          <p className="text-xs text-slate-500">
            Add verified client or principal contractor references. Keep unpublished until
            authorized.
          </p>
        </div>

        <form
          onSubmit={addReference}
          className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#F4F6F8] p-4 rounded-sm border border-slate-200"
        >
          <input
            type="text"
            required
            placeholder="Client / Principal Contractor Name"
            value={newRef.client_name}
            onChange={(e) => setNewRef({ ...newRef, client_name: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Project Title"
            value={newRef.project_title}
            onChange={(e) => setNewRef({ ...newRef, project_title: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Location"
            value={newRef.location}
            onChange={(e) => setNewRef({ ...newRef, location: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Work Scope"
            value={newRef.work_scope}
            onChange={(e) => setNewRef({ ...newRef, work_scope: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Add Client Reference</span>
            </button>
          </div>
        </form>

        {references.length > 0 && (
          <div className="space-y-2.5">
            {references.map((ref) => (
              <div
                key={ref.id}
                className="border border-slate-200 rounded-sm p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-heading font-bold text-sm text-[#0B1F3A]">
                    {ref.client_name} &mdash; {ref.project_title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {ref.location} {ref.work_scope ? `• ${ref.work_scope}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReference(ref)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-sm cursor-pointer ${
                      ref.is_published
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {ref.is_published ? 'Published' : 'Unpublished'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReference(ref.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
