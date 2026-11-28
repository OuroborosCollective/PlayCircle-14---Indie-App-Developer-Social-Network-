import React, { useEffect, useState } from 'react';
import { Lock, MessageSquare, Plus, Send, Users } from 'lucide-react';
import { SUBMITTABLE_CATEGORIES } from '../data/playStoreCatalog';
import {
  VALIDATION_LIMITS,
  type Conversation,
  type DirectMessage,
  type GroupMessage,
  type TesterGroup,
  type UserPublicProfile,
} from '../types/domain';
import {
  createTesterGroup,
  joinPublicGroup,
  sendDirectMessage,
  sendGroupMessage,
  startOrOpenConversation,
  subscribeConversations,
  subscribeDirectMessages,
  subscribeGroupMessages,
} from '../services/firestoreData';
import { useI18n } from '../i18n/I18nContext';
import { translateCategory } from '../i18n/catalogI18n';
import { interpolate } from '../i18n/types';

interface GroupsAndChatViewProps {
  currentUser: UserPublicProfile | null;
  groups: TesterGroup[];
  profiles: UserPublicProfile[];
  initialTab?: 'groups' | 'dm';
  initialConvId?: string | null;
  onRequireSignIn: () => void;
}

export function GroupsAndChatView({
  currentUser,
  groups,
  profiles,
  initialTab = 'groups',
  initialConvId = null,
  onRequireSignIn,
}: GroupsAndChatViewProps) {
  const { lang, messages } = useI18n();
  const g = messages.groups;
  const [tab, setTab] = useState<'groups' | 'dm'>(initialTab);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [groupMessages, setGroupMessages] = useState<GroupMessage[]>([]);
  const [groupMsgText, setGroupMsgText] = useState('');

  // Create group form
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupCat, setGroupCat] = useState(SUBMITTABLE_CATEGORIES[0]);
  const [groupPrivate, setGroupPrivate] = useState(true);

  // Direct Messaging
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(initialConvId);
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [dmText, setDmText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialConvId) setSelectedConvId(initialConvId);
  }, [initialConvId]);

  useEffect(() => {
    if (!currentUser) return;
    return subscribeConversations(currentUser.uid, setConversations);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || !selectedGroupId) return;
    return subscribeGroupMessages(selectedGroupId, setGroupMessages);
  }, [currentUser, selectedGroupId]);

  const activeConv = conversations.find((c) => c.id === selectedConvId) || null;

  useEffect(() => {
    if (!currentUser || !activeConv) return;
    return subscribeDirectMessages(activeConv.id, currentUser.uid, setDirectMessages);
  }, [currentUser, activeConv]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setErrorMsg(null);
    if (groupName.trim().length < 2) {
      setErrorMsg(g.errNameMin);
      return;
    }
    try {
      const id = await createTesterGroup({
        owner: currentUser,
        name: groupName,
        description: groupDesc,
        category: groupCat,
        isPrivate: groupPrivate,
      });
      setGroupName('');
      setGroupDesc('');
      setShowNewGroup(false);
      setSelectedGroupId(id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : g.errCreateFailed);
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    try {
      await joinPublicGroup(groupId, currentUser);
      setSelectedGroupId(groupId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : g.errJoinFailed);
    }
  };

  const handleSendGroupMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedGroupId || !groupMsgText.trim()) return;
    try {
      await sendGroupMessage({
        groupId: selectedGroupId,
        sender: currentUser,
        body: groupMsgText,
      });
      setGroupMsgText('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : g.errSendMsgFailed);
    }
  };

  const handleStartDmWith = async (target: UserPublicProfile) => {
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    try {
      const convId = await startOrOpenConversation(currentUser, target);
      setSelectedConvId(convId);
      setTab('dm');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : g.errOpenChatFailed);
    }
  };

  const handleSendDm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !activeConv || !dmText.trim()) return;
    try {
      await sendDirectMessage({
        conv: activeConv,
        senderId: currentUser.uid,
        body: dmText,
      });
      setDmText('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : g.errDmFailed);
    }
  };

  return (
    <div className="divide-y divide-[#242D3A]">
      {/* Mode Switch */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-[#11161D]">
        <div className="flex items-center gap-1 p-1 bg-[#0B0F14] border border-[#242D3A] rounded-lg">
          <button
            type="button"
            onClick={() => setTab('groups')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'groups' ? 'bg-[#1C2430] text-emerald-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{g.tabGroups}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('dm')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'dm' ? 'bg-[#1C2430] text-emerald-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{g.tabDm}</span>
          </button>
        </div>

        {tab === 'groups' && (
          <button
            type="button"
            onClick={() => {
              if (!currentUser) {
                onRequireSignIn();
                return;
              }
              setShowNewGroup((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{g.createGroupButton}</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-500/10 text-xs text-rose-300">{errorMsg}</div>
      )}

      {tab === 'groups' ? (
        <div className="p-5 space-y-5">
          {showNewGroup && (
            <form
              onSubmit={handleCreateGroup}
              className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-3"
            >
              <h3 className="text-sm font-semibold text-[#E6EDF3]">{g.newGroupTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder={g.groupNamePlaceholder}
                  maxLength={VALIDATION_LIMITS.GROUP_NAME_MAX}
                  required
                  className="px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
                <select
                  value={groupCat}
                  onChange={(e) => setGroupCat(e.target.value)}
                  className="px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                >
                  {SUBMITTABLE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {translateCategory(c, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                value={groupDesc}
                onChange={(e) => setGroupDesc(e.target.value)}
                rows={2}
                placeholder={g.groupDescPlaceholder}
                maxLength={VALIDATION_LIMITS.GROUP_DESC_MAX}
                className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
              />
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={groupPrivate}
                  onChange={(e) => setGroupPrivate(e.target.checked)}
                  className="rounded border-[#242D3A] bg-[#0B0F14]"
                />
                <span>{g.privateCheckbox}</span>
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
                >
                  {g.saveGroupButton}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#E6EDF3]">
                {interpolate(g.availableGroups, { count: groups.length })}
              </h3>
              {groups.length === 0 ? (
                <p className="text-xs text-slate-400">
                  {g.noGroups}
                </p>
              ) : (
                groups.map((grp) => (
                  <div
                    key={grp.id}
                    className={`p-4 rounded-xl border transition-colors ${
                      selectedGroupId === grp.id
                        ? 'bg-[#161C24] border-emerald-400/50'
                        : 'bg-[#11161D] border-[#242D3A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#E6EDF3] flex items-center gap-1.5">
                        {grp.isPrivate && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                        {grp.name}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        {interpolate(g.membersCount, { count: grp.membersCount })}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {translateCategory(grp.category, lang)} · {grp.isPrivate ? g.privateLabel : g.publicLabel}
                    </div>
                    {grp.description && (
                      <p className="text-xs text-slate-300 mt-2">{grp.description}</p>
                    )}
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleJoinGroup(grp.id)}
                        className="px-3 py-1.5 text-xs font-medium bg-[#0B0F14] border border-[#242D3A] rounded-lg text-emerald-300 hover:border-emerald-400"
                      >
                        {grp.ownerId === currentUser?.uid ? g.openChat : g.joinAndOpen}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 flex flex-col min-h-[340px]">
              <h3 className="text-sm font-semibold text-[#E6EDF3] pb-3 border-b border-[#242D3A]">
                {g.groupChatTitle}
              </h3>
              {!selectedGroupId ? (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                  {g.selectGroupPrompt}
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto py-3 space-y-2.5 max-h-72">
                    {groupMessages.length === 0 ? (
                      <p className="text-xs text-slate-400">{g.noGroupMessages}</p>
                    ) : (
                      groupMessages.map((m) => (
                        <div key={m.id} className="text-xs space-y-0.5">
                          <span className="font-semibold text-emerald-300">{m.senderName}: </span>
                          <span className="text-slate-200">{m.body}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSendGroupMsg} className="pt-3 border-t border-[#242D3A] flex gap-2">
                    <input
                      type="text"
                      value={groupMsgText}
                      onChange={(e) => setGroupMsgText(e.target.value)}
                      placeholder={g.groupMsgPlaceholder}
                      className="flex-1 px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg"
                    >
                      {messages.common.send}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Contacts & Active Conversations */}
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-300">{g.activeChats}</h3>
              {!currentUser ? (
                <p className="text-xs text-slate-400">{g.signInPrompt}</p>
              ) : conversations.length === 0 ? (
                <p className="text-xs text-slate-400">{g.noDmYet}</p>
              ) : (
                conversations.map((c) => {
                  const otherName =
                    c.participantA === currentUser.uid ? c.participantBName : c.participantAName;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedConvId(c.id)}
                      className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                        selectedConvId === c.id
                          ? 'bg-[#161C24] border-emerald-400/50 text-[#E6EDF3]'
                          : 'bg-[#11161D] border-[#242D3A] text-slate-300'
                      }`}
                    >
                      <div className="font-semibold">{otherName}</div>
                      {c.lastMessage && (
                        <div className="text-slate-400 truncate mt-0.5">{c.lastMessage}</div>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {currentUser && (
              <div className="space-y-2 pt-3 border-t border-[#242D3A]">
                <h3 className="text-xs font-semibold text-slate-300">{g.communityMembers}</h3>
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {profiles
                    .filter((p) => p.uid !== currentUser.uid)
                    .map((p) => (
                      <button
                        key={p.uid}
                        type="button"
                        onClick={() => handleStartDmWith(p)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-[#11161D] border border-[#242D3A] hover:border-emerald-400/40 text-xs flex items-center justify-between"
                      >
                        <span className="truncate text-[#E6EDF3]">{p.displayName}</span>
                        <span className="text-slate-400">@{p.handle}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Active 1:1 Thread */}
          <div className="md:col-span-2 bg-[#11161D] border border-[#242D3A] rounded-xl p-4 flex flex-col min-h-[380px]">
            <h3 className="text-sm font-semibold text-[#E6EDF3] pb-3 border-b border-[#242D3A]">
              {activeConv
                ? interpolate(g.privateChatWith, {
                    name:
                      activeConv.participantA === currentUser?.uid
                        ? activeConv.participantBName
                        : activeConv.participantAName,
                  })
                : g.privateChatArea}
            </h3>
            {!activeConv ? (
              <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                {g.selectConvPrompt}
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto py-3 space-y-2.5 max-h-80">
                  {directMessages.map((msg) => {
                    const isMine = msg.senderId === currentUser?.uid;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] px-3 py-2 rounded-lg text-xs ${
                            isMine
                              ? 'bg-emerald-400/20 border border-emerald-400/30 text-emerald-100'
                              : 'bg-[#0B0F14] border border-[#242D3A] text-slate-200'
                          }`}
                        >
                          {msg.body}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <form onSubmit={handleSendDm} className="pt-3 border-t border-[#242D3A] flex gap-2">
                  <input
                    type="text"
                    value={dmText}
                    onChange={(e) => setDmText(e.target.value)}
                    placeholder={g.dmPlaceholder}
                    maxLength={VALIDATION_LIMITS.DM_MAX}
                    className="flex-1 px-3 py-2 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{messages.common.send}</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
