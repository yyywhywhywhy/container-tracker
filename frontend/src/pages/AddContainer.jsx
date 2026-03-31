import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ContainerForm from '../components/ContainerForm.jsx';
import { getContainer } from '../api/containers.js';

export default function AddContainer() {
  const { id } = useParams();
  const isEdit = Boolean(id) && id !== 'new';
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    getContainer(id)
      .then((res) => setInitial(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/4" />
        <div className="h-64 bg-gray-100 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-6">
        {isEdit ? 'Edit Container' : 'Add New Container'}
      </h1>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ContainerForm initial={isEdit ? initial : undefined} />
      </div>
    </div>
  );
}
