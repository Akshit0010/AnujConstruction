import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../api/client';

export default function AdminCatalogTab() {
  const [services, setServices] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [editingSvcId, setEditingSvcId] = useState(null);
  const [svcDraft, setSvcDraft] = useState({
    short_description: '',
    full_description: '',
    imageFile: null,
  });
  const [savingSvc, setSavingSvc] = useState(false);
  const [newCapLabel, setNewCapLabel] = useState({});

  const [newMaterial, setNewMaterial] = useState({
    name: '',
    category: 'Crushed Stone Aggregates',
    description: '',
    typical_applications: '',
    is_active: true,
  });

  const load = async () => {
    const [svc, mat] = await Promise.all([api.getAdminServices(), api.getAdminMaterials()]);
    setServices(svc);
    setMaterials(mat);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleServicePublished = async (svc) => {
    await api.updateService(svc.id, { is_published: !svc.is_published });
    setServices((prev) =>
      prev.map((s) => (s.id === svc.id ? { ...s, is_published: !s.is_published } : s))
    );
  };

  const toggleOptionalCapability = async (svc, capIdx) => {
    const updatedCaps = (svc.optional_capabilities || []).map((cap, idx) =>
      idx === capIdx ? { ...cap, is_published: !cap.is_published } : cap
    );
    const updated = await api.updateService(svc.id, {
      optional_capabilities: updatedCaps,
    });
    setServices((prev) => prev.map((s) => (s.id === svc.id ? updated : s)));
  };

  const addOptionalCapability = async (e, svc) => {
    e.preventDefault();
    const label = (newCapLabel[svc.id] || '').trim();
    if (!label) return;
    const updatedCaps = [
      ...(svc.optional_capabilities || []),
      { label, is_published: false },
    ];
    const updated = await api.updateService(svc.id, {
      optional_capabilities: updatedCaps,
    });
    setServices((prev) => prev.map((s) => (s.id === svc.id ? updated : s)));
    setNewCapLabel((prev) => ({ ...prev, [svc.id]: '' }));
  };

  const startEditService = (svc) => {
    setEditingSvcId(svc.id);
    setSvcDraft({
      short_description: svc.short_description,
      full_description: svc.full_description,
      imageFile: null,
    });
  };

  const handleSaveService = async (e, svcId) => {
    e.preventDefault();
    setSavingSvc(true);
    try {
      const fd = new FormData();
      fd.append('short_description', svcDraft.short_description);
      fd.append('full_description', svcDraft.full_description);
      if (svcDraft.imageFile) {
        fd.append('image', svcDraft.imageFile);
      }
      const updated = await api.updateService(svcId, fd, true);
      setServices((prev) => prev.map((s) => (s.id === svcId ? updated : s)));
      setEditingSvcId(null);
    } finally {
      setSavingSvc(false);
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    await api.createMaterial(newMaterial);
    setNewMaterial({
      name: '',
      category: 'Crushed Stone Aggregates',
      description: '',
      typical_applications: '',
      is_active: true,
    });
    await load();
  };

  const toggleMaterialActive = async (mat) => {
    await api.updateMaterial(mat.id, { is_active: !mat.is_active });
    setMaterials((prev) =>
      prev.map((m) => (m.id === mat.id ? { ...m, is_active: !m.is_active } : m))
    );
  };

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Remove this material?')) return;
    await api.deleteMaterial(id);
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Services */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Infrastructure Services, Descriptions &amp; Confirmable Capabilities
          </h2>
          <p className="text-xs text-slate-500">
            Edit service descriptions, upload custom photographs, or approve individual
            capabilities (such as Manhole Construction items) before publishing publicly.
          </p>
        </div>

        <div className="space-y-4">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="border border-slate-200 p-4 rounded-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading font-bold text-[#0B1F3A]">{svc.title}</p>
                    {svc.is_optional && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-amber-100 text-amber-900 rounded-sm">
                        Optional Service
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{svc.short_description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      editingSvcId === svc.id ? setEditingSvcId(null) : startEditService(svc)
                    }
                    className="px-3 py-2 text-xs font-bold border border-slate-300 rounded-sm hover:bg-slate-50 cursor-pointer"
                  >
                    {editingSvcId === svc.id ? 'Close Editor' : 'Edit / Photo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleServicePublished(svc)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-sm cursor-pointer ${
                      svc.is_published
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {svc.is_published ? 'Published' : 'Unpublished (Click to Publish)'}
                  </button>
                </div>
              </div>

              {/* Service Description & Photo Editor */}
              {editingSvcId === svc.id && (
                <form
                  onSubmit={(e) => handleSaveService(e, svc.id)}
                  className="bg-[#F4F6F8] border border-slate-200 p-4 rounded-sm space-y-3"
                >
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Short Description
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={svcDraft.short_description}
                      onChange={(e) =>
                        setSvcDraft({ ...svcDraft, short_description: e.target.value })
                      }
                      className="w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Full Description
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={svcDraft.full_description}
                      onChange={(e) =>
                        setSvcDraft({ ...svcDraft, full_description: e.target.value })
                      }
                      className="w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="font-semibold text-slate-700 mr-2">
                        Upload Service Image:
                      </span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) =>
                          setSvcDraft({
                            ...svcDraft,
                            imageFile: e.target.files?.[0] || null,
                          })
                        }
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingSvc}
                      className="inline-flex items-center gap-1.5 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5 text-[#F59E0B]" />
                      <span>{savingSvc ? 'Saving...' : 'Save Service'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Confirmable Sub-Capabilities (e.g. Manhole Construction items) */}
              <div className="bg-[#F4F6F8] border border-slate-200 rounded-sm p-3.5 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3A]">
                  Confirmable Capabilities (Only approved items appear publicly)
                </p>
                {Array.isArray(svc.optional_capabilities) &&
                  svc.optional_capabilities.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {svc.optional_capabilities.map((cap, idx) => (
                        <button
                          key={cap.label}
                          type="button"
                          onClick={() => toggleOptionalCapability(svc, idx)}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-sm border text-xs font-semibold text-left cursor-pointer transition-colors ${
                            cap.is_published
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-[#0B1F3A]'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                cap.is_published ? 'text-emerald-600' : 'text-slate-300'
                              }`}
                            />
                            {cap.label}
                          </span>
                          <span className="text-[10px] uppercase font-bold">
                            {cap.is_published ? 'Approved' : 'Unpublished'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                <form
                  onSubmit={(e) => addOptionalCapability(e, svc)}
                  className="flex flex-col sm:flex-row gap-2 pt-1"
                >
                  <input
                    type="text"
                    placeholder="Add additional capability (stays unpublished until approved)"
                    value={newCapLabel[svc.id] || ''}
                    onChange={(e) =>
                      setNewCapLabel((prev) => ({ ...prev, [svc.id]: e.target.value }))
                    }
                    className="flex-1 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="bg-[#0B1F3A] text-white text-xs font-bold px-3 py-1.5 rounded-sm cursor-pointer shrink-0"
                  >
                    + Add Capability
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Materials */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-5">
        <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
          Construction Material Supply Catalog
        </h2>

        <form
          onSubmit={handleAddMaterial}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F4F6F8] p-4 rounded-sm border border-slate-200"
        >
          <input
            type="text"
            required
            placeholder="Material Name (e.g. 20 mm Aggregate)"
            value={newMaterial.name}
            onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Category (e.g. Sand, Stone Dust, Aggregates)"
            value={newMaterial.category}
            onChange={(e) => setNewMaterial({ ...newMaterial, category: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Description"
            value={newMaterial.description}
            onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Typical Applications"
            value={newMaterial.typical_applications}
            onChange={(e) =>
              setNewMaterial({ ...newMaterial, typical_applications: e.target.value })
            }
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2.5 rounded-sm cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#F59E0B]" />
              <span>Add Construction Material</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="flex items-center justify-between gap-3 border border-slate-200 p-4 rounded-sm"
            >
              <div>
                <p className="font-heading font-bold text-sm text-[#0B1F3A]">{mat.name}</p>
                <p className="text-xs text-slate-500">{mat.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleMaterialActive(mat)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-sm cursor-pointer ${
                    mat.is_active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {mat.is_active ? 'Active' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteMaterial(mat.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
