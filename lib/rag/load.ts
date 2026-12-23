import indexJson from '../../generated/index.json';
import denseJson from '../../generated/dense.json';
import sparseJson from '../../generated/sparse.json';
import {DenseIndex, type DenseFile} from './encoder';
import {Retriever} from './retrieve';
import {SparseIndex, type SparseIndexFile} from './sparse';
import type {IndexFile} from './types';

const index = indexJson as unknown as IndexFile;
let retriever: Retriever | null = null;

export function getIndex(): IndexFile {
  return index;
}

export function getRetriever(): Retriever {
  retriever ??= new Retriever(index);
  return retriever;
}

let sparse: SparseIndex | null | undefined;

/** The learned sparse index, or null when the build found passages without an encoding. */
export function getSparse(): SparseIndex | null {
  const data = sparseJson as unknown as SparseIndexFile | null;
  sparse ??= data ? new SparseIndex(data, index.chunks) : null;
  return sparse;
}

let dense: DenseIndex | null | undefined;

/** Passage vectors for the question encoder, or null when some passage has none. */
export function getDense(): DenseIndex | null {
  const data = denseJson as unknown as DenseFile | null;
  dense ??= data ? new DenseIndex(data, index.chunks) : null;
  return dense;
}
