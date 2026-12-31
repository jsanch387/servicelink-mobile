import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  FilterPills,
  InlineCardError,
  LoadMoreLink,
  SurfaceCard,
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { useTheme } from '../../../theme';
import { fireSuccessHaptic } from '../../../utils/feedbackHaptics';
import { ReviewCard } from '../components/ReviewCard';
import { ReviewsEmptyKnowledge } from '../components/ReviewsEmptyKnowledge';
import { ReviewsListSkeleton } from '../components/ReviewsListSkeleton';
import { ReviewsScreenTabs } from '../components/ReviewsScreenTabs';
import { ReviewsSettingsPanel } from '../components/ReviewsSettingsPanel';
import { ReviewsSummaryCard } from '../components/ReviewsSummaryCard';
import {
  REVIEWS_FILTER_ALL,
  REVIEWS_FILTER_NEEDS_REPLY,
  getReviewsFilterOptions,
} from '../constants';
import { REVIEWS_ROUTE_PARAMS } from '../constants/reviewsRouteParams';
import { REVIEWS_SCREEN_TAB } from '../constants/reviewsScreenTabs';
import { useReviewsInbox } from '../hooks/useReviewsInbox';
import { useSubmitReviewReply } from '../hooks/useSubmitReviewReply';
import { filterReviews } from '../utils/filterReviews';
import { resolveReviewsScreenTabParam } from '../utils/resolveReviewsScreenTabParam';

const KEYBOARD_SCROLL_INSET = 24;
const IOS_KEYBOARD_VERTICAL_OFFSET = 88;

export function ReviewsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const tabBarHeight = useBottomTabBarHeight();
  const inbox = useReviewsInbox();
  const submitReply = useSubmitReviewReply();
  const filterOptions = getReviewsFilterOptions();
  const [screenTab, setScreenTab] = useState(REVIEWS_SCREEN_TAB.REVIEWS);
  const [filterKey, setFilterKey] = useState(REVIEWS_FILTER_ALL);
  const [submittingReviewId, setSubmittingReviewId] = useState(/** @type {string | null} */ (null));
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollRef = useRef(/** @type {ScrollView | null} */ (null));
  const listOffsetRef = useRef(0);
  const cardOffsetRef = useRef(/** @type {Record<string, number>} */ ({}));
  const composingReviewIdRef = useRef(/** @type {string | null} */ (null));

  const filteredReviews = useMemo(
    () => filterReviews(inbox.reviews, filterKey),
    [filterKey, inbox.reviews],
  );

  const loadedCount = inbox.reviews.length;
  const feedCount = inbox.summary.totalCount;
  const showingCount = filteredReviews.length;
  const hasReviews = loadedCount > 0;
  const showServiceLinkSummary = feedCount > 0;

  const countLabel = useMemo(() => {
    if (filterKey !== REVIEWS_FILTER_NEEDS_REPLY) {
      if (feedCount > loadedCount) {
        return t('reviews.showingOf', {
          loaded: loadedCount,
          total: feedCount,
          defaultValue: 'Showing {{loaded}} of {{total}} reviews',
        });
      }
      const count = feedCount || loadedCount;
      return t('reviews.reviewCount', {
        count,
        defaultValue: count === 1 ? '{{count}} review' : '{{count}} reviews',
      });
    }
    return t('reviews.showingOf', {
      loaded: showingCount,
      total: loadedCount,
      defaultValue: 'Showing {{loaded}} of {{total}} reviews',
    });
  }, [feedCount, filterKey, loadedCount, showingCount, t]);

  const emptyFilterCopy = useMemo(() => {
    if (!hasReviews) return null;
    if (filterKey === REVIEWS_FILTER_NEEDS_REPLY) {
      return {
        title: t('reviews.noReviewsNeedReply', { defaultValue: 'No reviews need a reply' }),
        body: t('reviews.noReviewsNeedReplyBody', {
          defaultValue: 'When a customer leaves a review without a response, it will show up here.',
        }),
      };
    }
    return null;
  }, [filterKey, hasReviews, t]);

  const scrollToReviewComposer = useCallback((reviewId) => {
    const cardOffset = cardOffsetRef.current[reviewId];
    if (cardOffset == null) return;

    const targetY = Math.max(0, listOffsetRef.current + cardOffset - KEYBOARD_SCROLL_INSET);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ animated: true, y: targetY });
    });
  }, []);

  const handleComposerOpen = useCallback(
    (reviewId) => {
      composingReviewIdRef.current = reviewId;
      scrollToReviewComposer(reviewId);
      if (Platform.OS === 'ios') {
        setTimeout(() => scrollToReviewComposer(reviewId), 250);
      }
    },
    [scrollToReviewComposer],
  );

  const handleComposerClose = useCallback(() => {
    composingReviewIdRef.current = null;
  }, []);

  /** Feature announcements — open the Settings tab when a push deep-links here. */
  useFocusEffect(
    useCallback(() => {
      const nextTab = resolveReviewsScreenTabParam(route.params);
      if (!nextTab) {
        return;
      }
      setScreenTab(nextTab);
      navigation.setParams({
        [REVIEWS_ROUTE_PARAMS.SCREEN_TAB]: undefined,
      });
    }, [navigation, route.params]),
  );

  const handleReplySubmit = useCallback(
    async (reviewId, replyText) => {
      setSubmittingReviewId(reviewId);
      try {
        await submitReply.mutateAsync({ reviewId, replyText });
        fireSuccessHaptic();
      } finally {
        setSubmittingReviewId(null);
      }
    },
    [submitReply],
  );

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
      const activeReviewId = composingReviewIdRef.current;
      if (activeReviewId) {
        scrollToReviewComposer(activeReviewId);
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollToReviewComposer]);

  const scrollBottomPad = 28 + Math.max(tabBarHeight, 72) + keyboardHeight;
  const showSettingsTab = screenTab === REVIEWS_SCREEN_TAB.SETTINGS;
  const showEmptyKnowledge = !hasReviews && !inbox.listError && !inbox.isLoading;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        flex: {
          flex: 1,
        },
        scroll: {
          flex: 1,
        },
        content: {
          gap: 16,
          paddingBottom: scrollBottomPad,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 4,
        },
        filtersBlock: {
          gap: 10,
        },
        count: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
        },
        list: {
          gap: 10,
        },
        tabsBar: {
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        errorBlock: {
          marginBottom: 4,
        },
        emptyWrap: {
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 32,
        },
        emptyTitle: {
          color: colors.textSecondary,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.15,
          textAlign: 'center',
        },
        emptyBody: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
          marginTop: 8,
          textAlign: 'center',
        },
      }),
    [colors, scrollBottomPad],
  );

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? IOS_KEYBOARD_VERTICAL_OFFSET : 0}
        style={styles.flex}
      >
        <View style={styles.tabsBar}>
          <ReviewsScreenTabs value={screenTab} onChange={setScreenTab} />
        </View>
        <ScrollView
          ref={scrollRef}
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          contentContainerStyle={styles.content}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              colors={[colors.accent]}
              onRefresh={() => {
                void inbox.refetch();
              }}
              refreshing={inbox.isFetching && !inbox.isLoading}
              tintColor={colors.accent}
            />
          }
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          {showSettingsTab ? (
            <ReviewsSettingsPanel />
          ) : (
            <>
              {inbox.businessError ? (
                <View style={styles.errorBlock}>
                  <SurfaceCard padding="md">
                    <InlineCardError message={inbox.businessError} />
                  </SurfaceCard>
                </View>
              ) : null}

              {inbox.listError ? (
                <View style={styles.errorBlock}>
                  <SurfaceCard padding="md">
                    <InlineCardError message={inbox.listError} />
                  </SurfaceCard>
                </View>
              ) : null}

              {inbox.isLoading ? (
                <ReviewsListSkeleton />
              ) : (
                <>
                  {hasReviews && showServiceLinkSummary ? (
                    <ReviewsSummaryCard
                      averageRating={inbox.summary.averageRating}
                      breakdown={inbox.summary.breakdown}
                      totalCount={feedCount}
                    />
                  ) : null}

                  {showEmptyKnowledge ? <ReviewsEmptyKnowledge /> : null}

                  {hasReviews ? (
                    <View style={styles.filtersBlock}>
                      <FilterPills
                        options={filterOptions}
                        selectedKey={filterKey}
                        onSelect={setFilterKey}
                      />
                      <AppText style={styles.count}>{countLabel}</AppText>
                    </View>
                  ) : null}

                  {inbox.listError || !hasReviews ? null : filteredReviews.length > 0 ? (
                    <View
                      onLayout={(event) => {
                        listOffsetRef.current = event.nativeEvent.layout.y;
                      }}
                      style={styles.list}
                    >
                      {filteredReviews.map((review) => (
                        <View
                          key={review.id}
                          onLayout={(event) => {
                            cardOffsetRef.current[review.id] = event.nativeEvent.layout.y;
                          }}
                        >
                          <ReviewCard
                            body={review.body}
                            dateLabel={review.dateLabel}
                            isSubmittingReply={submittingReviewId === review.id}
                            rating={review.rating}
                            reply={review.ownerReply?.body ?? null}
                            reviewerName={review.authorDisplayName}
                            source={review.source}
                            onComposerClose={handleComposerClose}
                            onComposerOpen={() => handleComposerOpen(review.id)}
                            onReplySubmit={(text) => handleReplySubmit(review.id, text)}
                          />
                        </View>
                      ))}
                    </View>
                  ) : emptyFilterCopy ? (
                    <View style={styles.emptyWrap}>
                      <AppText style={styles.emptyTitle}>{emptyFilterCopy.title}</AppText>
                      <AppText style={styles.emptyBody}>{emptyFilterCopy.body}</AppText>
                    </View>
                  ) : null}

                  {inbox.hasMore ? (
                    <LoadMoreLink
                      accessibilityHint={t('reviews.loadMoreHint', {
                        defaultValue: 'Loads the next reviews',
                      })}
                      label={t('reviews.loadMore', { defaultValue: 'Load more' })}
                      loading={inbox.isLoadingMore}
                      onPress={() => {
                        void inbox.loadMore();
                      }}
                    />
                  ) : null}
                  {inbox.loadMoreError ? (
                    <AppText style={styles.emptyBody}>{inbox.loadMoreError}</AppText>
                  ) : null}
                </>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
